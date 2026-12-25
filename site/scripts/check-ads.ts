// npx tsx scripts/check-ads.ts
import assert from "assert";
import { planAds } from "../src/lib/ads";

const para = "word ".repeat(200) + "\n\n";
const long = `${para}## A\n\n${para}## B\n\n${para}## C\n\n${para}`;
const { parts } = planAds(long);
assert.equal(parts.length, 2);
assert.equal(parts.join(""), long); // nothing lost
assert.ok(parts[1].startsWith("## B"));
assert.equal(planAds(long, "yashts").parts.length, 1); // never inside prayers
assert.equal(planAds(para.repeat(5)).parts.length, 1); // no heading, no cut
assert.equal(planAds("Too short").show, false);
console.log("ads ok");
