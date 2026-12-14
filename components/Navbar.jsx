"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Menu, X, ChevronDown, ChevronUp,
  ShoppingCart, HelpCircle, User, Snowflake,
} from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import ProfileTooltip   from "./ProfileTooltip";
import ProductMenu      from "./ProductMenu";
import NavSearchTooltip from "./NavSearchTooltip";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { logoutUser } from "@/store/features/authSlice";
import { toggleCart }  from "@/store/features/cartUISlice";
import { useCartAnimationContext } from "@/context/CartAnimationContext";
import CartSidebar     from "@/components/cart/CartSidebar";
import CartBottomSheet from "@/components/cart/CartBottomSheet";
import BlackFridayBar  from "@/components/blackfriday/BlackFridayBar";
import { STORE_CATEGORIES } from "@/lib/categories";

const MOBILE_CATEGORIES = STORE_CATEGORIES;

const NAV_LINKS = [
  { label: "Power Banks",  href: "/products/power-banks" },
  { label: "Contact us",   href: "/contact" },
  { label: "Blogs",        href: "/blog" },
];

export default function Navbar() {
  const router   = useRouter();
  const dispatch = useDispatch();
  const pathname = usePathname();

  const { cartIconRef } = useCartAnimationContext();

  const cartItems  = useSelector((state) => state.cart.items);
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [menuOpen,   setMenuOpen]   = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const staticPaths    = ["/register", "/login", "/verify-email", "/reset-password", "/reset-password/token"];
  const noNavigationMenu = staticPaths.includes(pathname);

  useEffect(() => setHasMounted(true), []);

  useEffect(() => {
    setMenuOpen(false);
    setProductOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const handleLogout = async () => {
    const result = await dispatch(logoutUser());
    if (logoutUser.fulfilled.match(result)) {
      router.push("/login");
    } else {
      console.error("Logout failed:", result.payload);
    }
  };

  if (noNavigationMenu) return null;

  const handleCartClick = (e) => {
    e.preventDefault();
    dispatch(toggleCart());
  };

  return (
    <>
      <nav className="relative bg-white">
        {/* Black Friday strip while it's on; the usual delivery note otherwise */}
        <BlackFridayBar
          fallback={
            <div className="flex w-full items-center justify-between gap-3 bg-[#0d4a35] px-4 py-2.5 sm:justify-center sm:gap-6">
              <Snowflake aria-hidden size={16} strokeWidth={1.5} className="shrink-0 text-[#f5d67b]" />
              <span className="max-w-[260px] text-center text-[12px] font-semibold leading-snug text-white sm:max-w-none">
                All deliveries in Lagos are free on Thursday but express deliveries are priced
              </span>
              <Snowflake aria-hidden size={16} strokeWidth={1.5} className="shrink-0 text-[#f5d67b]" />
            </div>
          }
        />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centering Strategy: using flex-1 on the Left and Right containers forces the Middle container to absolute true center */}
          <div className="flex items-center justify-between w-full py-4 nav:py-5">
            
            {/* LEFT: Logo */}
            <div className="flex-1 flex justify-start">
              <Link href="/" className="flex items-center flex-shrink-0">
                <Image
                  width={84} height={40}
                  alt="FIL"
                  src="/fillogoxmas.png"
                  priority
                  className="h-10 w-auto"
                />
              </Link>
            </div>

            {/* CENTER: Desktop nav links - Pixel perfect matching */}
            <ul className="hidden nav:flex flex-shrink-0 items-center justify-center gap-10 text-[14px] font-medium text-[#1a1a1a]">
              <ProductMenu />
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-filgreen transition-colors duration-200">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li aria-hidden="true" className="w-4" />
              <NavSearchTooltip />
            </ul>

            {/* RIGHT: Desktop icons - Re-ordered to match your image exactly */}
            <ul className="hidden nav:flex flex-1 items-center justify-end gap-8">
              <ProfileTooltip />
              <li>
                <Link href="/contact" className="flex items-center text-[#1a1a1a] hover:text-filgreen transition-colors" aria-label="Help">
                  <HelpCircle size={20} strokeWidth={1.75} />
                </Link>
              </li>
              <li>
                <button
                  ref={cartIconRef}
                  onClick={handleCartClick}
                  className="flex items-center text-[#1a1a1a] hover:text-filgreen transition-colors relative"
                  aria-label="Cart"
                >
                  <ShoppingCart size={20} strokeWidth={1.75} />
                  {hasMounted && totalItems > 0 && (
                    <motion.span
                      key={totalItems}
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}
                      className="absolute -top-2 -right-2 flex justify-center items-center bg-[#1a1a1a] border-2 border-white rounded-full min-w-[18px] h-[18px] px-1 text-white text-[10px] font-bold leading-none"
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </button>
              </li>
            </ul>

            {/* MOBILE: Right icons */}
            <div className="nav:hidden flex flex-1 items-center justify-end gap-5">
              <NavSearchTooltip />

              <button
                ref={cartIconRef}
                onClick={handleCartClick}
                className="flex items-center text-[#1a1a1a] hover:text-filgreen transition-colors relative"
                aria-label="Cart"
              >
                <ShoppingCart size={20} strokeWidth={1.75} />
                {hasMounted && totalItems > 0 && (
                  <motion.span
                    key={totalItems}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    className="absolute -top-2 -right-2 flex justify-center items-center bg-[#1a1a1a] border-2 border-white rounded-full min-w-[16px] h-[16px] px-1 text-white text-[9px] font-bold leading-none"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </button>

              <button
                className="text-[#1a1a1a] hover:text-filgreen transition-colors"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={24} strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom dashed divider */}
        <div
          className="w-full h-px"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to right, #d1d1d1 0, #d1d1d1 4px, transparent 4px, transparent 10px)",
          }}
        />

        {/* ── MOBILE FULLSCREEN DRAWER ── */}
        <AnimatePresence>
          {menuOpen && (
            <motion.aside
              key="mobile-drawer"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
              className="fixed inset-0 z-50 nav:hidden bg-white overflow-y-auto"
            >
              <div className="h-1 w-full bg-gradient-to-r from-[#b8e8c8] via-[#7ed09a] to-[#b8e8c8]" />

              <div className="px-6 pt-6 pb-10">
                <button
                  onClick={() => setMenuOpen(false)}
                  className="text-[#1a1a1a] hover:text-filgreen transition-colors mb-6"
                  aria-label="Close menu"
                >
                  <X size={26} strokeWidth={2} />
                </button>

                <div className="flex flex-col">
                  {/* PRODUCT accordion */}
                  <div>
                    <button
                      onClick={() => setProductOpen((o) => !o)}
                      className="w-full flex items-center justify-between py-4 text-left"
                    >
                      <span className="font-medium text-[17px] text-[#1a1a1a]">All Products</span>
                      {productOpen
                        ? <ChevronUp size={20} className="text-[#1a1a1a]" />
                        : <ChevronDown size={20} className="text-[#1a1a1a]" />
                      }
                    </button>

                    <AnimatePresence initial={false}>
                      {productOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <ul className="pb-2 space-y-4">
                            {MOBILE_CATEGORIES.map((cat) => (
                              <li key={cat.slug}>
                                <Link
                                  href={`/products/${cat.slug}`}
                                  onClick={() => setMenuOpen(false)}
                                  className="flex items-center gap-3 text-[15px] text-[#4A4A4A] hover:text-filgreen transition-colors"
                                >
                                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.theme.exploreBg }} />
                                  {cat.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {NAV_LINKS.map((l) => (
                    <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block py-4 font-medium text-[17px] text-[#1a1a1a] hover:text-filgreen transition-colors">{l.label}</Link>
                  ))}

                  <Link
                    href="/cart"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between py-4 font-medium text-[17px] text-[#1a1a1a] hover:text-filgreen transition-colors"
                  >
                    <span>Cart</span>
                    {totalItems > 0 && (
                      <span className="flex justify-center items-center bg-[#1a1a1a] text-white rounded-full min-w-[24px] h-[24px] px-2 text-[12px] font-bold">
                        {totalItems}
                      </span>
                    )}
                  </Link>

                  {isAuthenticated && (
                    <>
                      <Link href="/profile"                onClick={() => setMenuOpen(false)} className="block py-4 font-medium text-[17px] text-[#1a1a1a] hover:text-filgreen transition-colors">My Profile</Link>
                      <Link href="/profile?tab=My%20Orders" onClick={() => setMenuOpen(false)} className="block py-4 font-medium text-[17px] text-[#1a1a1a] hover:text-filgreen transition-colors">My Orders</Link>
                      <Link href="/profile?tab=Wishlist"   onClick={() => setMenuOpen(false)} className="block py-4 font-medium text-[17px] text-[#1a1a1a] hover:text-filgreen transition-colors">Wishlist</Link>
                      {user?.role === "admin" && (
                        <Link href="/admin_console" onClick={() => setMenuOpen(false)} className="block py-4 font-medium text-[17px] text-[#1a1a1a] hover:text-filgreen transition-colors">Admin Dashboard</Link>
                      )}
                      {user?.role === "creator" && (
                        <Link href="/creator" onClick={() => setMenuOpen(false)} className="block py-4 font-medium text-[17px] text-[#1a1a1a] hover:text-filgreen transition-colors">Creator Dashboard</Link>
                      )}
                    </>
                  )}
                </div>

                <div className="mt-8">
                  {!isAuthenticated ? (
                    <>
                      <p className="text-[15px] text-[#1a1a1a] mb-4">You are not a member?</p>
                      <Link
                        href="/login"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-center gap-2 w-full py-4 bg-[#1a1a1a] hover:bg-black rounded-full text-white text-[15px] font-medium transition-colors"
                      >
                        <User size={16} strokeWidth={2} />
                        Sign in
                      </Link>
                    </>
                  ) : (
                    <>
                      <p className="text-[15px] text-[#1a1a1a] mb-4">
                        Signed in as{" "}
                        <span className="font-semibold">{user?.firstName || "User"}</span>
                      </p>
                      <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 w-full py-4 bg-[#1a1a1a] hover:bg-black rounded-full text-white text-[15px] font-medium transition-colors"
                      >
                        Logout
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </nav>

      <CartSidebar />
      <CartBottomSheet />
    </>
  );
}