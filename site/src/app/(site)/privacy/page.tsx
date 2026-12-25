import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { adsOn } from "@/lib/ads";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "What personal information this website collects, why, and your rights under India's Digital Personal Data Protection Act, 2023.",
};

const UPDATED = "24 December 2026";

export default function PrivacyPage() {
  const { name, email, address } = site.contact;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy notice", href: "/privacy" }]} />
      <h1 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] text-ink">Privacy notice</h1>
      <p className="mt-2 text-ink-soft">Last updated {UPDATED}</p>

      <div className="mt-6 space-y-5 [&_a]:text-link [&_a]:underline text-[1.12rem] leading-relaxed text-ink [&_h2]:mt-9 [&_h2]:font-display [&_h2]:text-[1.5rem] [&_li]:mt-2 [&_ul]:list-disc [&_ul]:pl-6">
        <p>
          This website is run by {name} (“we”). This notice explains, in plain words, what personal information we collect, why we
          collect it, how long we keep it, and your rights under India’s Digital Personal Data Protection Act, 2023. We collect as
          little as we can.
        </p>

        <h2>1. Reading the website</h2>
        <p>
          You can read everything without giving us any personal information.{" "}
          {adsOn
            ? "We ourselves do not build a profile of what you read. Google, which supplies the advertisements on our article pages, does use cookies, as explained next."
            : "We do not use advertising or tracking cookies and we do not build a profile of what you read."}
        </p>
        {adsOn ? (
          <p>
            <strong>Advertisements:</strong> our article pages show advertisements from Google AdSense, which help pay for this website.
            Google and other advertising companies use cookies, your IP address and similar information to choose and measure
            advertisements, including from your earlier visits to this and other websites. You can turn off personalised advertisements in{" "}
            <a href="https://adssettings.google.com">Google’s Ads Settings</a> or at{" "}
            <a href="https://www.aboutads.info/choices">aboutads.info</a>, and read{" "}
            <a href="https://policies.google.com/technologies/partner-sites">how Google uses this information</a>. Readers in Europe and
            the UK are asked for their choice first.
          </p>
        ) : null}
        <p>
          To know how many people read the site, we count page views per day: which page, which country (worked out from your internet
          connection at the time, not stored with anything about you), the type of device (phone, tablet or computer) and which website
          sent you here. We do <strong>not</strong> store your IP address and these counts cannot identify you. To count you only once a
          day, your browser keeps a small note containing only today’s date.
        </p>

        <h2>2. Comments</h2>
        <ul>
          <li>
            <strong>What:</strong> your name, your email address and your comment.
          </li>
          <li>
            <strong>Why:</strong> your name and comment are shown on the website once approved. Your email is used only so that{" "}
            {name} can reply to you about your comment. It is never shown on the website and never shared.
          </li>
          <li>
            <strong>How long:</strong> for as long as the comment stays on the website. Ask us and we will remove it.
          </li>
          <li>
            Only if you tick “Remember my name and email”, they are saved in your own browser for your next comment. Untick it to remove
            them.
          </li>
        </ul>

        <h2>3. Newsletter (new articles by email)</h2>
        <ul>
          <li>
            <strong>What:</strong> your email address, your first name if you give it, the topics you choose, and a record of when you
            agreed to this notice.
          </li>
          <li>
            <strong>Why:</strong> only to email you new articles, and articles on the topics you chose. Your topics are used for nothing
            else.
          </li>
          <li>
            <strong>Your agreement:</strong> we add you only after you tick the box on the sign-up form <em>and</em> click the link in our
            confirmation email.
          </li>
          <li>
            <strong>How long:</strong> until you unsubscribe. Every newsletter has a link to change your topics, unsubscribe, or{" "}
            <strong>delete your details</strong> straight away. If you use the “Unsubscribe” link, only your email address is kept on a
            do-not-email list, so that you are never emailed again.
          </li>
          <li>Readers who subscribed on our earlier WordPress.com website were moved to this newsletter and have the same choices.</li>
        </ul>

        <h2>4. Emails you send us</h2>
        <p>If you email us, we keep your message and address in our email inbox to reply to you.</p>

        <h2>5. Who helps us</h2>
        <p>
          We do not sell or rent your information, and we share it with no one except these services that run the website for us,
          only for the purposes above:
        </p>
        <ul>
          <li>Cloudflare (website hosting; its servers briefly keep technical logs, which include IP addresses, for security)</li>
          <li>Google Firebase (stores comments and visitor counts)</li>
          <li>Brevo (sends the newsletter and the confirmation emails)</li>
          <li>Google Gmail (our email inbox)</li>
          {adsOn ? <li>Google AdSense (shows the advertisements on article pages, as explained in section 1)</li> : null}
        </ul>
        <p>Some of these services may store information outside India.</p>

        <h2>6. Your rights</h2>
        <p>Under the Digital Personal Data Protection Act, 2023, you can ask us to:</p>
        <ul>
          <li>tell you what personal information we hold about you and how it is used;</li>
          <li>correct, complete or update it;</li>
          <li>delete it;</li>
          <li>stop using it, by withdrawing your agreement at any time (as easy as giving it: one click in any newsletter);</li>
          <li>let someone you nominate use these rights for you if you die or cannot do so yourself.</li>
        </ul>
        <p>
          Write to us at <a href={`mailto:${email}`}>{email}</a>. We will reply within 30 days. If you are not satisfied with our reply,
          you may complain to the Data Protection Board of India.
        </p>

        <h2>7. Children</h2>
        <p>
          The comment form and the newsletter are for people aged 18 or over. If you are younger, please ask a parent or guardian to
          contact us for you. If we learn that we hold a child’s details without a parent’s permission, we will delete them.
        </p>

        <h2>8. Keeping it safe</h2>
        <p>
          Only {name} and the website administrator can see email addresses, using password-protected accounts. If your information is
          ever exposed, we will tell you and the Data Protection Board of India as the law requires.
        </p>

        <h2>9. Contact</h2>
        <p>
          For any question or complaint about your information:
          <br />
          {name}
          <br />
          {address}
          <br />
          <a href={`mailto:${email}`}>{email}</a>
        </p>
        <p>If you would like this notice in Gujarati, Hindi or another Indian language, email us and we will send it to you.</p>
        <p>
          <Link href="/newsletter">Newsletter sign-up</Link>
        </p>
      </div>
    </div>
  );
}
