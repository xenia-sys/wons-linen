export const siteUrl = "https://www.wonslinen.vn";
export const storeAddress = {
  streetAddress: "115 Trần Huy Liệu, Phú Nhuận Ward",
  addressLocality: "Ho Chi Minh City",
  addressCountry: "VN",
};

export const socialProfiles = {
  instagram: "https://www.instagram.com/wons_linen/",
  facebook: "https://www.facebook.com/WonSfashion/",
  threads: "https://www.threads.com/@wons_linen",
};

/** Tells search engines that this website, the shop and the social profiles are the same brand. */
export const storeStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: "WONS LINEN",
      alternateName: ["WONS", "WONS Fashion"],
      publisher: { "@id": `${siteUrl}/#store` },
    },
    {
      "@type": "ClothingStore",
      "@id": `${siteUrl}/#store`,
      url: `${siteUrl}/`,
      name: "WONS LINEN",
      alternateName: ["WONS", "WONS Fashion"],
      logo: `${siteUrl}/icon.png`,
      image: `${siteUrl}/og-wons.png`,
      email: "linenwons@gmail.com",
      telephone: "+84912562991",
      address: {
        "@type": "PostalAddress",
        ...storeAddress,
      },
      // Shop opening hours, as on the Google Business Profile. Customer care hours differ; see the policies.
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "10:00",
        closes: "22:00",
      },
      sameAs: Object.values(socialProfiles),
    },
  ],
};
