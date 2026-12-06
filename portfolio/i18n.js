// English is intentionally unavailable until editorial approval; shared IDs and modules.
export const locales={zh:{lang:'zh-Hant',available:true,works:'能力與作品',showcase:'作品展示',behind:'幕後決策',close:'關閉案例',back:'返回作品',loading:'正在載入案例…',missing:'這個案例目前沒有可顯示的內容。',retry:'重新載入',review:'本機審查版',pending:'展示素材待補',draft:'來源資料供內部審查，尚未完成正式策展與文案審定。'},en:{lang:'en',available:false}};
export function getLocale(locale='zh'){if(!locales[locale]?.available)throw Error('Locale is not publication approved');return locales[locale];}
