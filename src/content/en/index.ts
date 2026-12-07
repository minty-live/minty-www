import shared from "./shared";
import home from "./home";
import pricing from "./pricing";
import learning from "./learning";
import xero from "./xero";
import faq from "./faq";
import contact from "./contact";

/**
 * The English text of the site: the source every translation follows, and the shape it must have
 * (src/content/types.ts). Other languages live beside it, one folder each (src/content/zh-hk/).
 */
const en = { shared, home, pricing, learning, xero, faq, contact };

export default en;
