import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";
import Header from "@/components/header";
import Image from "next/image";
import { getMadarChildBySlugFromStore } from "@/lib/madar-children-store";
import ChildDetailView from "./child-detail-view";

export const dynamic = "force-dynamic";

type MadarChildDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function MadarChildDetailPage({
  params,
}: MadarChildDetailPageProps) {
  const { slug } = await params;
  const child = await getMadarChildBySlugFromStore(slug);

  if (!child) {
    return (
      <div className="min-h-screen w-full bg-white max-w-[1920px] mx-auto">
        <Header />
        <div className="w-full flex items-center justify-around">
          <div className="w-11/12 h-1 border-b border-gray-900"></div>
        </div>
        <section className="w-full py-20">
          <div className="container mx-auto px-6">
            <p className="mx-auto max-w-3xl rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-amber-900">
              محتوای موردنظر پیدا نشد.
            </p>
          </div>
        </section>
        <ContactSection />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white max-w-[1920px] mx-auto">
      <Header />
      <div className="w-full flex items-center justify-around">
        <div className="w-11/12 h-1 border-b border-gray-900"></div>
      </div>

      <section className="w-full py-10">
        <div className="container mx-auto px-6">
          <div className="flex justify-center mb-10">
            <div className="relative inline-block">
              <Image
                src="/icons/smallGreenCover.svg"
                alt="Green Cover"
                width={253}
                height={122}
                className="w-auto h-auto"
              />
              <span className="absolute inset-0 flex items-center justify-center text-h4 text-white font-bold persian-text pr-6 ml-15">
                درباره ما
              </span>
            </div>
          </div>

          <ChildDetailView child={child} />
        </div>
      </section>

      <ContactSection />
      <Footer />
    </div>
  );
}
