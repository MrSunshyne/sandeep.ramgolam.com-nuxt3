import { defineEventHandler, setHeader } from "h3";
import { buildSiteIndex } from "../utils/site-index";

export default defineEventHandler(async (event) => {
  const index = await buildSiteIndex(event);
  setHeader(event, "content-type", "application/json; charset=utf-8");
  return index;
});
