import Image from "next/image";

export default function AboutSection() {
  return (
    <section className="w-full bg-white py-10">
      <div className="container mx-auto px-6">
        {/* Title with Icon */}
        <div className="flex justify-center items-center gap-3">
          <Image
            src="/icons/minimalLogo.svg"
            alt="Leaf Icon"
            width={32}
            height={32}
            className="w-8 h-8"
          />
          <h2 className="text-h2 text-gray-800 persian-text">
            <span className="text-emerald-600 font-bold">خانه ما</span>
            <span className="font-medium">درانه</span>
          </h2>
        </div>

        {/* Description Box */}
        <div className="max-w-4xl mx-auto">
          {/* Mobile: CSS Border | Desktop: SVG Background */}
          <div className="relative border-2 border-emerald-500 rounded-2xl p-6 md:border-0 md:rounded-none md:p-0">
            {/* SVG Background - Only visible on desktop */}
            <Image
              src={"/icons/bigGreenCoverLine.svg"}
              alt="Big Green Frame"
              fill
              priority
              className="hidden md:block object-contain object-center"
              sizes="896px"
            />

            {/* Content Box */}
            <div className="relative md:p-12 md:py-16">
              <p className="text-body text-gray-700 leading-relaxed text-justify persian-text md:text-body-lg md:px-8">
                ایده‌ها در «مادرانه» فقط ساخته نمی‌شوند؛ پرورش پیدا می‌کنند...
                ما با تکیه بر تجربه، خلاقیت و نگاه مرداقبانه، کنار برندها
                می‌ایستیم تا از یک حرف ساده به هویتی ماندگار برسند. اینجا
                جایی‌است که ایده‌ها رشد می‌کنند، داستان‌ها شکل می‌گیرند و برندها
                پرورش پیدا می‌کنند... ما با تکیه بر تجربه، خلاقیت و نگاه
                مرداقبانه، کنار برندها می‌ایستیم تا از یک حرف ساده به هویتی
                ماندگار برسند. اینجا جایی‌است که ایده‌ها رشد می‌کنند، داستان‌ها
                شکل می‌گیرند و برندها، بالغ می‌شوند.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
