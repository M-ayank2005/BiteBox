"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import {
  ChefHat,
  House,
  Compass,
  SquarePlus,
  Users,
  Bookmark,
  UserRound,
  X,
} from "lucide-react";
import ModeToggle from "./modeToggle";
import { UserAuth } from "../app/context/AuthContext";
const links = [
  ["Home", "/", House],
  ["Explore", "/recipes", Compass],
  ["Create", null, SquarePlus],
  ["Community", "/post", Users],
  ["Kitchen", "/kitchen", Bookmark],
];
export default function Navbar() {
  const path = usePathname().replace(/\/$/, "") || "/";
  const modal = useRef(null);
  const { user } = UserAuth();
  if (path === "/chat") return null;
  return (
    <header className="bb-head">
      <div className="bb-wrap">
        <Link className="bb-logo" href="/">
          <ChefHat size={36} className="rounded-xl bg-amber-400 p-1.5 text-stone-900" />
          BiteBox
        </Link>
        <nav aria-label="Main">
          {links.map(([label, url, Icon]) =>
            url ? (
              <Link
                key={url}
                href={url}
                aria-current={
                  path === url ||
                  (url === "/post" && /^\/(streams|post)\//.test(path))
                    ? "page"
                    : undefined
                }
              >
                <Icon size={20} />
                {label}
              </Link>
            ) : (
              <button key={label} onClick={() => modal.current.showModal()}>
                <Icon size={20} />
                {label}
              </button>
            ),
          )}
        </nav>
        <ModeToggle />
        <Link
          className="bb-account"
          href={user ? "/profile" : "/LoginPage"}
          aria-label={user ? "Profile" : "Sign in"}
        >
          <UserRound size={20} />
          {user ? "Profile" : "Sign in"}
        </Link>
        <dialog ref={modal} aria-label="Create">
          <button aria-label="Close" onClick={() => modal.current.close()}>
            <X />
          </button>
          <h2>Share with BiteBox</h2>
          {[
            ["Publish a recipe", "/postrecipe"],
            ["Start a discussion", "/post/createpost"],
            ["Go live", "/streams/startnewlive"],
          ].map(([label, url]) => (
            <Link
              key={url}
              href={user ? url : "/LoginPage?next=" + url}
              onClick={() => modal.current.close()}
            >
              {label} →
            </Link>
          ))}
        </dialog>
      </div>
    </header>
  );
}
