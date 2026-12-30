"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  Search,
  ArrowRight,
  Video,
  MessagesSquare,
  Salad,
  Sparkles,
  ShoppingBasket,
} from "lucide-react";
import { UserAuth } from "../app/context/AuthContext";
import picks from "../lib/Homepagerecipe.json";
import { endpoint } from "../app/apiClient";
const categories = [
  "All",
  "Breakfast",
  "Main Course",
  "Lunch",
  "Dinner",
  "Snack",
  "Dessert",
  "Appetizer",
  "Salad",
  "Soup",
  "Beverage",
];
function useShelf() {
  const { user } = UserAuth();
  const key = "bb:saved:" + (user?.uid || "guest");
  const [shelf, setShelf] = useState({});
  useEffect(() => {
    function read() {
      try {
        const rows = JSON.parse(localStorage.getItem(key) || "[]");
        setShelf({ key, rows: Array.isArray(rows) ? rows : [] });
      } catch {
        setShelf({ key, rows: [] });
      }
    }
    read();
    window.addEventListener("storage", read);
    window.addEventListener("bb-save", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("bb-save", read);
    };
  }, [key]);
  return { key, rows: shelf.key === key ? shelf.rows : [] };
}
export function SaveButton({ recipe }) {
  const { key, rows } = useShelf();
  const { user, loading } = UserAuth();
  const { _id, title, coverImage, author, category } = recipe;
  const saved = rows.some((r) => r._id === _id);
  function toggle() {
    if (!user) {
      location.assign(
        "/LoginPage?next=" + encodeURIComponent("/view?id=" + _id),
      );
      return;
    }
    try {
      const updated = saved
        ? rows.filter((r) => r._id !== _id)
        : [{ _id, title, coverImage, author, category }, ...rows];
      localStorage.setItem(key, JSON.stringify(updated));
      window.dispatchEvent(new Event("bb-save"));
    } catch {
      alert("Could not save. Check your browser storage.");
    }
  }
  return (
    <button
      className="bb-save"
      disabled={loading}
      onClick={toggle}
      aria-pressed={saved}
      aria-label={
        (saved ? "Remove from Kitchen: " : "Save to Kitchen: ") + title
      }
    >
      <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
      {saved ? "Saved" : "Save"}
    </button>
  );
}
function Dish({ dish }) {
  const [failed, setFailed] = useState(false);
  return (
    <article>
      <Link
        href={dish._id ? "/view?id=" + dish._id : "/homemenuview?id=" + dish.id}
      >
        <div className="bb-photo">
          {!failed && (dish.coverImage || dish.imageLink) ? (
            <img
              alt=""
              loading="lazy"
              src={dish.coverImage || dish.imageLink}
              onError={() => setFailed(true)}
            />
          ) : (
            <Salad size={48} />
          )}
        </div>
        <div className="bb-body">
          <small>{dish.category || "BiteBox pick"}</small>
          <h3>{dish.title}</h3>
          <span>{dish.author || "BiteBox kitchen"}</span>
        </div>
      </Link>
      {dish._id && <SaveButton recipe={dish} />}
    </article>
  );
}
function Feed({ mode }) {
  const home = mode === "home",
    kitchen = mode === "kitchen";
  const params = useSearchParams();
  const q = params.get("q") || "",
    category = params.get("category") || "All";
  const { rows } = useShelf();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [before, setBefore] = useState("");
  const [retry, setRetry] = useState(0);
  const limit = home ? 6 : 12;
  useEffect(() => {
    if (kitchen) return;
    const abort = new AbortController();
    setStatus("loading");
    const query = new URLSearchParams({
      q,
      category: category === "All" ? "" : category,
      limit,
      before,
    });
    fetch(endpoint + "/api/recipes?" + query, { signal: abort.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        if (abort.signal.aborted) return;
        if (!Array.isArray(data)) throw Error();
        setItems((old) => (before ? [...old, ...data] : data));
        setStatus(data.length === limit ? "more" : "done");
      })
      .catch(() => {
        if (!abort.signal.aborted) setStatus("error");
      });
    return () => abort.abort();
  }, [q, category, kitchen, limit, before, retry]);
  const list = kitchen ? rows : items;
  return (
    <main className="bb-wrap bb-main">
      {home ? (
        <section className="bb-hero">
          <div>
            <small>From the BiteBox kitchen</small>
            <h1>
              What are we
              <br />
              cooking <em>today?</em>
            </h1>
            <form action="/recipes">
              <Search size={20} />
              <input
                name="q"
                aria-label="Search recipes"
                placeholder="Search dishes or ingredients"
              />
              <button aria-label="Search">
                <ArrowRight />
              </button>
            </form>
          </div>
          <Link href="/homemenuview?id=1001">
            <img src={picks[0].imageLink} alt="Samosa" />
            <span>
              Try our samosa <ArrowRight size={16} />
            </span>
          </Link>
        </section>
      ) : (
        <h1>{kitchen ? "My kitchen" : "Explore recipes"}</h1>
      )}
      {home || kitchen ? (
        <div className="bb-tools">
          {(kitchen
            ? [
                [ShoppingBasket, "Shopping & logs", "/profile"],
                [Salad, "Meal planner", "/menu"],
                [Sparkles, "Ask the chef", "/chat"],
              ]
            : [
                [MessagesSquare, "Discussions", "/post"],
                [Video, "Live cooking", "/streams"],
                [Salad, "HealthyAI", "/menu"],
                [Sparkles, "Ask the chef", "/chat"],
              ]
          ).map(([Icon, label, path]) => (
            <Link key={path} href={path}>
              <Icon size={20} />
              {label}
            </Link>
          ))}
        </div>
      ) : (
        <>
          <form action="/recipes">
            <Search size={20} />
            <input
              name="q"
              defaultValue={q}
              placeholder="Dish, ingredient or cook"
              aria-label="Search recipes"
            />
            <input type="hidden" name="category" value={category} />
            <button aria-label="Search">
              <ArrowRight />
            </button>
          </form>
          <div className="bb-filters">
            {categories.map((c) => (
              <Link
                aria-current={category === c ? "true" : undefined}
                key={c}
                href={"/recipes?" + new URLSearchParams({ q, category: c })}
              >
                {c}
              </Link>
            ))}
          </div>
        </>
      )}
      <div className="bb-title">
        <h2>
          {home
            ? "Fresh from the community"
            : kitchen
              ? "Saved on this device"
              : q
                ? "Results for “" + q + "”"
                : "Latest recipes"}
        </h2>
        {home && <Link href="/recipes">Explore all →</Link>}
      </div>
      <div className="bb-grid">
        {list.map((d) => (
          <Dish dish={d} key={d._id} />
        ))}
        {!kitchen &&
          status === "loading" &&
          [1, 2, 3].map((n) => (
            <div key={n} className="bb-skeleton" aria-hidden="true" />
          ))}
      </div>
      {!kitchen && status === "loading" && (
        <p role="status">Loading recipes…</p>
      )}
      {!kitchen && status === "error" && (
        <p role="alert">
          Recipes couldn’t load.{" "}
          <button onClick={() => setRetry(retry + 1)}>Try again</button>
        </p>
      )}
      {!list.length && (kitchen || status === "done") && (
        <p>
          {kitchen
            ? "Save a recipe to find it here."
            : "No matching dishes yet."}{" "}
          <Link href={home ? "/postrecipe" : "/recipes"}>
            {home ? "Share a recipe" : "Browse all recipes"} →
          </Link>
        </p>
      )}
      {!kitchen && !home && status === "more" && (
        <button className="bb-more" onClick={() => setBefore(items.at(-1)._id)}>
          Load more recipes
        </button>
      )}
      {home && (
        <>
          <h2>BiteBox favourites</h2>
          <div className="bb-grid">
            {picks.slice(1, 4).map((d) => (
              <Dish key={d.id} dish={d} />
            ))}
          </div>
        </>
      )}
      <footer>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/custoratings">Review BiteBox</Link>
      </footer>
    </main>
  );
}
function Results({ mode }) {
  const params = useSearchParams();
  return <Feed mode={mode} key={mode + params.toString()} />;
}
export default function Catalog(props) {
  return (
    <Suspense fallback={<p>Loading kitchen…</p>}>
      <Results {...props} />
    </Suspense>
  );
}
