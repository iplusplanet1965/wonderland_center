"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, FileText, Lock, Mail, ShieldCheck } from "lucide-react";
import { ALLIANCE_PARTNERS } from "@/config/homeData";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useMemberPortal } from "@/components/auth/MemberPortalProvider";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { SOCIAL_LINKS } from "@/config/socialLinks";

export function AllianceFooter() {
  const { isEn } = useLocale();
  const { openIntakeModal } = useMemberPortal();
  const pathname = usePathname();
  const isHomeDark = pathname === "/";

  return (
    <footer
      id="alliance-governance"
      className={
        isHomeDark
          ? "bg-[#06101B] text-[#F5F2EB]/80 border-t border-[#C8B182]/20"
          : "bg-[var(--color-trust-navy-deep)] text-slate-200 border-t border-white/10 mt-16"
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Partner Wall */}
        <div className="border-b border-white/10 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-teal-300">
              {isEn
                ? "Alliance Partners & Open Coalition Tracks"
                : "聯盟夥伴與開放合作領域"}
            </h2>
            <button
              type="button"
              onClick={() => openIntakeModal("ngo_onboarding")}
              className="text-xs font-medium text-teal-300 hover:text-white underline underline-offset-4 cursor-pointer text-left sm:text-right"
            >
              {isEn ? "Apply to become an NGO Partner →" : "申請加入成為公益夥伴 →"}
            </button>
          </div>
          <p className="text-xs text-slate-400 mb-5 leading-relaxed">
            {isEn
              ? "We welcome mission-aligned nonprofits, community hubs, and everyday volunteers who want to stop scams—no tech background required."
              : "我們歡迎痛恨詐騙、認同隱私保護理念的公益團體與熱心民眾一起加入，免電腦專長也能從 10 分鐘小任務開始幫忙。"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ALLIANCE_PARTNERS.map((partner) => (
              <div
                key={partner.name}
                className={`rounded-xl px-3.5 py-3 flex flex-col justify-between ${
                  partner.established
                    ? "bg-white/10 border border-teal-400/35"
                    : "bg-white/5 border border-dashed border-white/20"
                }`}
              >
                <div className="text-sm font-bold text-white leading-snug">
                  {isEn ? partner.nameEn : partner.name}
                </div>
                <div
                  className={`mt-1 text-[11px] ${
                    partner.established ? "text-teal-300 font-semibold" : "text-amber-200/90"
                  }`}
                >
                  {isEn ? partner.roleEn : partner.role}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="md:col-span-2 lg:col-span-5 space-y-4">
            <BrandLogo dark />
            <p className="text-sm text-slate-300 leading-relaxed">
              {isEn
                ? "A civic anti-fraud coalition uniting everyday volunteers, community hubs, and nonprofits around anonymous scam warnings, easy-to-read safety guides, and transparent impact points."
                : "結合熱心公民、社區據點與公益團體的反詐合作平台。透過匿名詐騙回報、長輩看得懂的防詐指引與公開透明的公益點數，一起守護家人與社會信任。"}
            </p>
            <div className="rounded-xl bg-white/5 border border-teal-400/25 p-4 text-xs text-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-teal-300">
                <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isEn
                    ? "Privacy Protection & Non-Financial Pledge"
                    : "個資保護與純公益安全承諾"}
                </span>
              </div>
              <p className="leading-relaxed text-slate-300">
                {isEn
                  ? "Never share real names, national IDs, medical records, or bank numbers—our system also auto-hides personal details before saving. All points are strictly non-financial civic records; this site never generates, stores, or touches any cryptocurrency private keys."
                  : "請勿張貼真實姓名、病歷、身分證字號與銀行帳戶，系統在存檔前也會自動幫您打碼隱藏。本網站點數純屬公益貢獻紀錄，不涉金錢交易，絕不生成、儲存或索取任何虛擬貨幣私鑰。"}
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {isEn ? "Platform" : "核心功能"}
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/issues/ai-security-anti-fraud" className="hover:text-white">
                  {isEn ? "AI Security & Anti-Fraud" : "AI 資安與防詐專題"}
                </Link>
              </li>
              <li>
                <Link href="/issues" className="hover:text-white">
                  {isEn ? "All Advocacy Issues" : "社會議題總覽"}
                </Link>
              </li>
              <li>
                <Link href="/forum" className="hover:text-white">
                  {isEn ? "Alliance Forum" : "聯盟論壇"}
                </Link>
              </li>
              <li>
                <Link href="/forum/groups" className="hover:text-white">
                  {isEn ? "Working Groups" : "專題工作小組"}
                </Link>
              </li>
              <li>
                <Link href="/volunteer" className="hover:text-white">
                  {isEn ? "Volunteer Task Wall" : "義工任務牆"}
                </Link>
              </li>
              <li>
                <Link href="/points" className="hover:text-white">
                  {isEn ? "Bilateral Points Hub" : "雙邊點數中心"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {isEn ? "Governance" : "透明治理"}
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link
                  href="/points#ledger"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-300" />
                  <span>{isEn ? "Public Points Ledger" : "公開點數帳本"}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/issues/ai-security-anti-fraud#toolkit"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <FileText className="w-3.5 h-3.5 text-teal-300" />
                  <span>{isEn ? "Anti-Fraud Toolkit" : "防詐急救包與教案"}</span>
                </Link>
              </li>
              <li>
                <Link href="/report-scam" className="hover:text-white">
                  {isEn ? "Anonymous Scam Report" : "匿名詐騙樣本通報"}
                </Link>
              </li>
              <li>
                <a
                  href="https://wonderland.expert/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  <span>{isEn ? "Partner Store wonderland.expert" : "合作商城 wonderland.expert"}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {isEn ? "Contact & Annual Reports" : "聯絡與年度報告"}
            </h3>
            <p className="text-sm text-slate-300">
              {isEn
                ? "NGO partnerships, incident assistance, press verification, or governance reports:"
                : "NGO 結盟、資安事件協助、媒體查證或年度治理報告索取："}
            </p>
            <div className="inline-flex items-center gap-2 max-w-full rounded-lg bg-white/10 px-3.5 py-2 text-sm font-semibold text-white select-all break-all">
              <Mail className="w-4 h-4 text-teal-300 shrink-0" aria-hidden="true" />
              <span>service.contact@wonderland.ngo</span>
            </div>
            <p className="text-xs text-slate-400 pt-1">
              {isEn
                ? "The Inaugural 2026 Annual Impact Report is published every Q1 under CC BY-SA 4.0."
                : "年度影響力報告（2026 創始年報）將於每年 Q1 以 CC BY-SA 4.0 開放授權公開。"}
            </p>
          </div>
        </div>


        {/* Social Links (data-driven, CMD-122/123) */}
        <div className="pt-4 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
              {isEn ? "Follow Us" : "追蹤我們"}
            </span>
            {SOCIAL_LINKS.filter(link => !link.locales || link.locales.includes(isEn ? "en" : "zh")).map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1 text-slate-200 hover:text-white transition-colors"
              >
                {link.icon && <span aria-hidden="true">{link.icon}</span>}
                <span>{isEn ? link.labelEn : link.labelZh}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            {isEn
              ? `© ${new Date().getFullYear()} Haven of Hope Alliance (wonderland.ngo). Open civic advocacy content licensed under CC BY-SA 4.0.`
              : `© ${new Date().getFullYear()} 水月道場・希望之園（Haven of Hope · wonderland.ngo）. 開放公益倡議內容採 CC BY-SA 4.0 授權。`}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/privacy" className="hover:text-white underline underline-offset-4">
              {isEn ? "Privacy Policy" : "隱私權政策"}
            </Link>
            <span>·</span>
            <Link href="/terms" className="hover:text-white underline underline-offset-4">
              {isEn ? "Terms of Service" : "服務條款"}
            </Link>
            <span>·</span>
            <span>{isEn ? "Accessible & Large-Print Friendly" : "無障礙與大字友善"}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
