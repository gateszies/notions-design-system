import type { Preview } from "@storybook/react-vite";
import "@fontsource/corben/700.css";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/700.css";
import "@fontsource/google-sans-code/400.css";
import "../src/styles.css";
import "./preview.css";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: { title: "Theme", icon: "mirror", items: ["dark", "light"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "dark" },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme === "light" ? "light" : "dark";
      document.documentElement.className = theme;
      return (
        <div className="min-h-screen bg-surface p-6 font-body text-ink">
          <Story />
        </div>
      );
    },
  ],
  parameters: { layout: "fullscreen" },
};

export default preview;
