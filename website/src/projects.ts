export type Project = {
  name: string;
  text: string;
  price: "Free" | "Paid";
  source: "open source" | "closed source";
  link: { label: string; url: string };
};

const libraries = "https://github.com/navama-xyz/shared-libs-rust/tree/main";

/** The "For developers" list, in the order of the page. */
export const projects: Project[] = [
  {
    name: "md-editor MCP plugin",
    text: "Lets AI agents use md-editor: open files, type, click, take screenshots and record short videos.",
    price: "Free",
    source: "open source",
    link: { label: "How to set it up", url: "https://mde.navama.xyz/manual/ai-agents/" },
  },
  {
    name: "md2docx",
    text: "A Rust library that turns Markdown into a Word document.",
    price: "Free",
    source: "open source",
    link: { label: "Source code", url: `${libraries}/md2docx` },
  },
  {
    name: "egui-plugin",
    text: "A Rust library that adds plugins to egui apps.",
    price: "Free",
    source: "open source",
    link: { label: "Source code", url: `${libraries}/egui-plugin` },
  },
  {
    name: "egui-mcp",
    text: "A Rust library that lets AI agents drive egui apps.",
    price: "Free",
    source: "open source",
    link: { label: "Source code", url: `${libraries}/egui-mcp` },
  },
];
