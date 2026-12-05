// TypeDoc writes the TypeScript reference of blockr.assistant into
// vignettes/articles/typescript, as Markdown pages.
// Then pkgdown builds the pages into articles of the package's site.
// The options are those that blockr.ui offers every package, as
// `@blockr/ui/docs`.
// Run: npm run docs

import { typedocOptions } from "@blockr/ui/docs";

// The assistant does not offer an entry that another package imports.
// So the reference documents only the module that core mounts: the module of
// the plugin class, in srcts/modules/assistant_plugin.
// TypeDoc warns about each module that the pages below do not name.
export default typedocOptions({
  reference: {},
  modules: {
    title: "The assistant's module",
    description:
      "The module of the assistant's plugin class, which core mounts. " +
      "It gives the major version of core's JS API that it was built against, and the class as its default export.",
    pages: [
      {
        title: "Assistant plugin",
        description:
          "The module of the plugin class `assistant_plugin`. " +
          "Its start opens the assistant of each board, and its `ui` draws the chat.",
        modules: ["assistant_plugin"],
      },
    ],
  },
});
