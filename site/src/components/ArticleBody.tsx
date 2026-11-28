import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";

// Old WordPress links/images point at our own domain: serve them from this app
// (public/wp-content/uploads, and next.config redirects for old article URLs).
const ownDomain = /^https?:\/\/(www\.)?ramiyarkaranjia\.com(?=\/|$)/i;
const urlTransform = (url: string) =>
  defaultUrlTransform(url.replace(ownDomain, "") || "/");

export function ArticleBody({ content }: { content: string }) {
  return (
    <div className="prose-article fade-mount">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={urlTransform}
        components={{
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a
                href={href}
                {...(external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
