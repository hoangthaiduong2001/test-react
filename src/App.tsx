import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import UserList from "./User";

export default function App() {
  const [items, setItems] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const loaderRef = useRef<HTMLDivElement | null>(null);
  const { t, i18n } = useTranslation("common");

  const fetchData = (page: number) => {
    return new Promise<number[]>((resolve) => {
      setTimeout(() => {
        resolve(Array.from({ length: 10 }, (_, i) => (page - 1) * 10 + i + 1));
      }, 1000);
    });
  };

  useEffect(() => {
    if (!isLoading) return;
    fetchData(page).then((newItems) => {
      setItems((prev) => [...prev, ...newItems]);
      setIsLoading(false);
    });
  }, [isLoading, page]);

  useEffect(() => {
    const target = loaderRef.current;
    if (!target) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !isLoading) {
        setIsLoading(true);
        setPage((prev) => prev + 1);
      }
    });

    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [isLoading]);

  return (
    <div>
      <div>
        <p>{t("welcome", { name: "Duong" })}</p>

        <button onClick={() => i18n.changeLanguage("en")}>English</button>
        <button onClick={() => i18n.changeLanguage("vi")}>Tiếng Việt</button>
      </div>

      <UserList
        users={[
          { id: "1", name: "user01", age: "20" },
          { id: "2", name: "user02", age: "21" },
          { id: "3", name: "user03", age: "22" },
        ]}
      />

      <div>
        <h2>Infinite Scroll with Intersection Observer</h2>
        <ul>
          {items.map((item) => (
            <li key={`item-${item}`}>Item {item}</li>
          ))}
        </ul>

        {isLoading && <p style={{ color: "blue" }}>Loading...</p>}
        <div ref={loaderRef} style={{ height: "50px" }} />
      </div>
    </div>
  );
}
