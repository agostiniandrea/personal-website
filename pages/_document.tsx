import Document, {
  DocumentContext,
  DocumentInitialProps,
  Head,
  Html,
  Main,
  NextScript,
} from "next/document";

import { ServerStyleSheet } from "styled-components";

import { colors } from "@config/customizations/colors";
import { PRE_HYDRATION_VIEW_SCRIPT } from "@lib/utils/mobileNav";
import { PRE_HYDRATION_THEME_SCRIPT } from "@lib/utils/theme";

type MyDocumentProps = DocumentInitialProps & { locale: string };

export default class MyDocument extends Document<MyDocumentProps> {
  static async getInitialProps(ctx: DocumentContext): Promise<MyDocumentProps> {
    const sheet = new ServerStyleSheet();
    const originalRenderPage = ctx.renderPage;

    /* vinext (the production runtime) does not hand `locale` to the document's
       context, so `ctx.locale` is empty there and every page, /it included,
       was served with lang="en". The App does get the router, so the locale is
       read from it while the page renders. It lives in this call's own
       variable, never in module state, so concurrent requests cannot mix up. */
    let renderedLocale: string | undefined;

    try {
      ctx.renderPage = () =>
        originalRenderPage({
          enhanceApp: (App) => (props) => {
            renderedLocale =
              props.router?.locale ??
              (props.pageProps as { locale?: string } | undefined)?.locale;
            return sheet.collectStyles(<App {...props} />);
          },
        });

      const initialProps = await Document.getInitialProps(ctx);
      return {
        ...initialProps,
        styles: [initialProps.styles, sheet.getStyleElement()],
        locale: ctx.locale || renderedLocale || "en",
      };
    } finally {
      sheet.seal();
    }
  }

  render() {
    return (
      <Html lang={this.props.locale}>
        <Head>
          <style
            dangerouslySetInnerHTML={{
              __html: `
                html { background: ${colors.background}; }
                body { background: ${colors.background}; color: ${colors.main}; font-family: sans-serif; margin: 0; padding: 0; }
                a { color: inherit; text-decoration: none; }
                button { background: none; border: none; }
              `,
            }}
          />
        </Head>
        <body>
          {/* Restores an explicit theme choice before first paint, so forcing
              light on a dark OS never flashes the dark background */}
          <script
            dangerouslySetInnerHTML={{ __html: PRE_HYDRATION_THEME_SCRIPT }}
          />
          {/* Resolves the active mobile view from the hash before first paint
              so deep links (e.g. /#forest) never flash the Home tab */}
          <script
            dangerouslySetInnerHTML={{ __html: PRE_HYDRATION_VIEW_SCRIPT }}
          />
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
