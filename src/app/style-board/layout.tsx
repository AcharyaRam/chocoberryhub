import { notFound } from "next/navigation";

/** For us while building. The finished website answers "nothing here". */
export default function StyleBoardLayout({ children }: LayoutProps<"/style-board">) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
