import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="agency-footer">
      <div className="agency-shell">
        <div className="agency-footer__top">
          <Link href="/" className="agency-footer__logo" aria-label="مادرانه">
            <Image src="/icons/orginalLogo.svg" alt="" width={60} height={45} />
            <Image src="/icons/nameLogo.svg" alt="مادرانه" width={125} height={24} />
          </Link>

          <nav aria-label="پیوندهای پایین صفحه">
            <Link href="/work">کارها</Link>
            <Link href="/#services">خدمات</Link>
            <Link href="/aboutUs">قصه‌ی ما</Link>
            <Link href="/suggestForm">تماس</Link>
          </nav>
        </div>

        <div className="agency-footer__bottom">
          <p>© ۱۴۰۵ مادرانه. همه‌ی حقوق محفوظ است.</p>
          <p dir="ltr">Independent brand &amp; creative agency</p>
          <a href="#top" aria-label="بازگشت به بالای صفحه">
            بالا ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
