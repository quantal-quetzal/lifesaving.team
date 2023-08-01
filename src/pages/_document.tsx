import Document, { Head, Html, Main, NextScript } from "next/document";

class MyDocument extends Document {
  render() {
    return (
      <Html>
        <Head />
        <body>
          <Main />
          <div id="portal"></div>
          <NextScript />
        </body>
        <script
          defer
          src="http://localhost:3000/widgetScript.js"
          data-launchpad-slug="accentro-ai"
        />
      </Html>
    );
  }
}

export default MyDocument;
