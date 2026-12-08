// app/api/paystack/route.js
import axios from "axios";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sessionUserId, validatePromo } from "@/lib/promo";
import { findCreatorCode } from "@/lib/promoCodes";
import { REF_COOKIE } from "@/lib/referral";
import { deliveryFeeFor, priceCart } from "@/lib/pricing";
import { isAdminRequest } from "@/lib/auth";
import { isBlackFridayLive } from "@/lib/blackFriday";
import { BUNDLE_PROMO_MESSAGE, isAdminOnlyOrder, isBundleItem, promoEligibleSubtotal } from "@/lib/bundles";
import { hasEmoji, stripEmoji } from "@/lib/sanitize";
import PendingCheckout from "@/models/PendingCheckout";
import crypto from "crypto";

// Text fields from the checkout form that end up on the order
const TEXT_FIELDS = ["firstName", "lastName", "email", "phone", "addPhone", "city", "address", "orderNote"];

// Our own reference, so the checkout can be saved before the shopper goes to Paystack
const newReference = () => `FIL-${Date.now().toString(36)}-${crypto.randomBytes(5).toString("hex")}`;

const isValidEmail = (email) => {
  if (!email || typeof email !== "string") return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
};

const isValidPhone = (phone) => {
  if (!phone) return false;
  const digits = String(phone).replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 14;
};

export async function POST(req) {

  const origin = req.headers.get("origin") || req.headers.get("referer")?.replace(/\/$/, "") || process.env.NEXT_PUBLIC_BASE_URL;
  try {
    const body = await req.json();

    // Handle both checkout modal (full) and checkout button (simple) formats
    const {
      cartItems: modalCartItems,
      deliveryInfo,
      promoCode: requestedPromo,
      items: simpleItems,
      email: simpleEmail,
      address: simpleAddress,
      gaClientId,
      debugInfo,
    } = body;

    // Promo codes are off while the Black Friday flash deals run (the deal prices are the discount)
    const promoCode = isBlackFridayLive() ? null : requestedPromo;

    // Determine which format we're using
    const isSimpleCheckout = !deliveryInfo && simpleItems && simpleEmail;

    const finalCartItems = modalCartItems || simpleItems || [];
    // Who is buying comes from the session cookie, not the request body
    const finalUserId = await sessionUserId();
    // Creator whose ?ref= link brought the shopper in (lib/referral.js); credited on the order
    await connectDB();
    const referralCode = (await findCreatorCode(req.cookies.get(REF_COOKIE)?.value).catch(() => null))?.code || null;

    // Log GA client_id for debugging (Vercel logs)
    console.log('[Paystack API] Received gaClientId:', gaClientId);
    console.log('[Paystack API] Client ID source:', debugInfo?.clientIdSource);
    console.log('[Paystack API] Full request body keys:', Object.keys(body));
    console.log('[Paystack API] Is simple checkout:', isSimpleCheckout);
    console.log('[Paystack API] Has deliveryInfo:', !!deliveryInfo);
    console.log('[Paystack API] Debug info from client:', debugInfo);

    // ── Server-side validation ──
    if (isSimpleCheckout) {
      // Simple checkout validation
      const email = String(simpleEmail || "").trim().toLowerCase();
      if (!isValidEmail(email)) {
        return NextResponse.json(
          { message: "Invalid email address" },
          { status: 400 }
        );
      }

      // Prices come from the database, not the cart the browser sent
      await connectDB();
      const priced = await priceCart(finalCartItems, { isAdmin: isAdminRequest(req) });
      if (priced.error) {
        return NextResponse.json({ message: priced.error }, { status: 400 });
      }
      const { subTotal } = priced;
      const total = subTotal; // No delivery fee for simple checkout

      if (total <= 0) {
        return NextResponse.json(
          { message: "Invalid order total" },
          { status: 400 }
        );
      }

      // ── Call Paystack for simple checkout ──
      const paystackRes = await axios.post(
        "https://api.paystack.co/transaction/initialize",
        {
          email: email,
          amount: Math.round(total * 100),
          currency: "NGN",
          channels: ["bank", "bank_transfer", "ussd", "qr", "mobile_money", "eft"], // Exclude card payment only
          metadata: {
            referralCode,
            cartItems: priced.items,
            userId: finalUserId,
            subTotal,
            discount: 0,
            deliveryFee: 0,
            total,
            simpleCheckout: true,
            gaClientId, // Pass GA client_id to webhook
            clientIdSource: debugInfo?.clientIdSource || 'unknown',
          },
          callback_url: `${origin}/checkout/success`,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      return NextResponse.json({
        authorization_url: paystackRes.data.data.authorization_url,
        reference: paystackRes.data.data.reference,
      });
    }

    // Full checkout modal validation
    if (!deliveryInfo) {
      return NextResponse.json(
        { message: "Delivery information is required" },
        { status: 400 }
      );
    }

    const email = String(deliveryInfo.email || "").trim().toLowerCase();
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { message: "Invalid email address" },
        { status: 400 }
      );
    }

    if (!isValidPhone(deliveryInfo.phone)) {
      return NextResponse.json(
        { message: "Invalid phone number" },
        { status: 400 }
      );
    }

    if (!deliveryInfo.firstName?.trim() || !deliveryInfo.lastName?.trim()) {
      return NextResponse.json(
        { message: "First and last name are required" },
        { status: 400 }
      );
    }

    // Emojis cut Paystack's metadata short and once lost a paid order (see lib/sanitize.js)
    if (TEXT_FIELDS.some((f) => hasEmoji(deliveryInfo[f]))) {
      return NextResponse.json(
        { message: "Please remove emojis from your details and try again." },
        { status: 400 }
      );
    }

    if (!deliveryInfo.address?.trim() || !deliveryInfo.city?.trim()) {
      return NextResponse.json(
        { message: "Complete delivery address is required" },
        { status: 400 }
      );
    }

    // Prices, delivery fee and discount are all worked out here from the database;
    // the amounts in the browser's cart are ignored
    await connectDB();
    const priced = await priceCart(finalCartItems, { isAdmin: isAdminRequest(req) });
    if (priced.error) {
      return NextResponse.json({ message: priced.error }, { status: 400 });
    }
    const { subTotal } = priced;

    const delivery = await deliveryFeeFor(deliveryInfo.deliveryType, deliveryInfo.region?.name, subTotal, promoCode, {
      hasBundle: priced.items.some(isBundleItem), // no free delivery with combo deals
    });
    if (delivery.error) {
      return NextResponse.json({ message: delivery.error }, { status: 400 });
    }
    // Admin-only test products are delivered free, so a test order costs exactly the product price
    const deliveryFee = isAdminOnlyOrder(priced.items) ? 0 : delivery.fee;

    let discount = 0;
    let appliedPromo = null;
    if (promoCode) {
      // Bundles are already discounted, so the code only applies to everything else
      const promoBase = promoEligibleSubtotal(priced.items);
      if (promoBase <= 0) {
        return NextResponse.json({ message: BUNDLE_PROMO_MESSAGE }, { status: 400 });
      }
      const promo = await validatePromo({
        code: promoCode, userId: finalUserId, cartValue: promoBase, phone: deliveryInfo.phone, email,
      });
      if (!promo.valid) {
        return NextResponse.json({ message: promo.message }, { status: promo.status });
      }
      discount = promo.amount;
      appliedPromo = promo.code;
    }

    const total = Math.max(0, subTotal - discount + deliveryFee);

    if (total <= 0) {
      return NextResponse.json(
        { message: "Invalid order total" },
        { status: 400 }
      );
    }

    // Only the fields the order needs, never whatever else the browser sent
    const clean = (v) => stripEmoji(String(v ?? "")).trim();
    const checkout = {
      referralCode,
      cartItems: priced.items,
      deliveryInfo: {
        firstName: clean(deliveryInfo.firstName),
        lastName: clean(deliveryInfo.lastName),
        email,
        phone: String(deliveryInfo.phone).replace(/\D/g, ""),
        addPhone: String(deliveryInfo.addPhone || "").replace(/\D/g, ""),
        region: delivery.region,
        city: clean(deliveryInfo.city),
        address: clean(deliveryInfo.address),
        // As priced by deliveryFeeFor: Regular in Lagos, Interstate elsewhere, or Express / Free
        deliveryType: delivery.deliveryType,
        orderNote: clean(deliveryInfo.orderNote).slice(0, 500),
      },
      promoCode: appliedPromo,
      subTotal,
      discount,
      deliveryFee,
      total,
      userId: finalUserId,
      gaClientId, // Pass GA client_id to webhook
      clientIdSource: debugInfo?.clientIdSource || 'unknown',
    };

    // Save the order details on our side first: verify-payment and the webhook build the
    // order from this, so it doesn't depend on Paystack returning the metadata intact
    const reference = newReference();
    await PendingCheckout.create({ reference, data: checkout });

    // ── Call Paystack ──
    const paystackRes = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email: email, // sanitized email
        amount: Math.round(total * 100), // in kobo
        currency: "NGN",
        channels: ["bank_transfer", "bank", "ussd"], // Exclude card payment
        reference,
        // Still sent as a fallback and for the Paystack dashboard
        metadata: checkout,
        callback_url: `${origin}/checkout/success`,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return NextResponse.json({
      authorization_url: paystackRes.data.data.authorization_url,
      reference: paystackRes.data.data.reference,
    });
  } catch (error) {
    console.error("Paystack Error:", error.response?.data || error.message);
    return NextResponse.json(
      { message: error.response?.data?.message || "Payment initiation failed" },
      { status: 500 }
    );
  }
}
