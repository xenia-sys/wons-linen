export const siteUrl = "https://www.wonslinen.vn";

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
        streetAddress: "115 Trần Huy Liệu, Phú Nhuận Ward",
        addressLocality: "Ho Chi Minh City",
        addressCountry: "VN",
      },
      sameAs: Object.values(socialProfiles),
    },
  ],
};
