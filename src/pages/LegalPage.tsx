import React from 'react';
import { Link } from 'react-router-dom';
import { Language } from '../types';
import { SEOHead } from '../components/SEOHead';

export type LegalDoc = 'privacy' | 'terms' | 'cancellation';

interface Section {
  h: string;
  p?: string[];
  list?: string[];
}

interface Doc {
  title: string;
  intro: string;
  sections: Section[];
}

const PHONE = '+90 533 534 88 06';
const EMAIL = 'info@voyra.tours';
const UPDATED = { en: '3 December 2026', tr: '3 Aralık 2026' };

const CONTENT: Record<LegalDoc, Record<Language, Doc>> = {
  privacy: {
    en: {
      title: 'Privacy Policy',
      intro: 'This policy explains how Voyra Tours handles your personal data, in line with the Turkish Personal Data Protection Law No. 6698 (KVKK) and, where it applies, the EU General Data Protection Regulation (GDPR).',
      sections: [
        { h: '1. Data controller', p: [`The controller of your personal data is İrem Dalar (Voyra Tours). Contact: ${EMAIL}, ${PHONE}.`] },
        { h: '2. Data we receive', list: [
          'Details you send us through the website forms, WhatsApp, phone or e-mail: name, contact details, travel dates, number of travellers and your requests.',
          'To complete a booking: the passenger and identification details required by airlines, hotels and Turkish law.',
          'Messages typed into the website chat assistant. It is automated; please do not enter passport, payment or health information.',
          'Technical data such as IP address and browser type, which our hosting provider processes to deliver the website.',
        ] },
        { h: '3. Why we use it', list: [
          'To answer your enquiries and prepare offers.',
          'To make and perform your booking (contract).',
          'To meet legal, tax and regulatory obligations.',
          'To keep the website working and secure (legitimate interest).',
        ] },
        { h: '4. Sharing', p: [
          'We share only what is needed with the suppliers of your trip (airlines, hotels, transfer companies, guides, balloon operators, insurers) and with public authorities where the law requires it. We do not sell your data.',
          'Website forms are delivered to our inbox by the FormSubmit service (formsubmit.co). FormSubmit, WhatsApp (Meta), our hosting provider and Google Fonts are third-party services that may process data outside Turkey under their own privacy policies.',
        ] },
        { h: '5. Browser storage', p: ['The website stores tour and destination content in your browser (local storage). We do not use advertising or analytics cookies. You can delete stored data in your browser settings.'] },
        { h: '6. Retention', p: ['We keep personal data only as long as needed for the purposes above and for the periods required by law, then delete or anonymise it.'] },
        { h: '7. Your rights', p: [`Under Article 11 of KVKK (and the GDPR where applicable) you may ask whether we process your data, access it, have it corrected or deleted, object to processing, and claim compensation for unlawful processing. Send requests to ${EMAIL}. We respond within 30 days. You may also complain to the Personal Data Protection Authority.`] },
      ],
    },
    tr: {
      title: 'Gizlilik Politikası ve KVKK Aydınlatma Metni',
      intro: 'Bu metin, Voyra Tours’un kişisel verilerinizi 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve uygulanabildiği hallerde AB Genel Veri Koruma Tüzüğü (GDPR) kapsamında nasıl işlediğini açıklar.',
      sections: [
        { h: '1. Veri sorumlusu', p: [`Kişisel verilerinizin veri sorumlusu İrem Dalar’dır (Voyra Tours). İletişim: ${EMAIL}, ${PHONE}.`] },
        { h: '2. İşlenen veriler', list: [
          'Web sitesi formları, WhatsApp, telefon veya e-posta ile ilettiğiniz bilgiler: ad, iletişim bilgileri, seyahat tarihi, kişi sayısı ve talepleriniz.',
          'Rezervasyon için: havayolları, oteller ve mevzuatın gerektirdiği yolcu ve kimlik bilgileri.',
          'Web sitesindeki sohbet asistanına yazdığınız mesajlar. Asistan otomatiktir; lütfen pasaport, ödeme veya sağlık bilgisi yazmayın.',
          'Sitenin sunulabilmesi için barındırma sağlayıcımızın işlediği IP adresi ve tarayıcı türü gibi teknik veriler.',
        ] },
        { h: '3. İşleme amaçları ve hukuki sebepler', list: [
          'Taleplerinizi yanıtlamak ve teklif hazırlamak.',
          'Rezervasyonunuzu oluşturmak ve yerine getirmek (sözleşmenin ifası).',
          'Yasal, vergisel ve idari yükümlülükleri yerine getirmek.',
          'Sitenin çalışmasını ve güvenliğini sağlamak (meşru menfaat).',
        ] },
        { h: '4. Aktarım', p: [
          'Verileriniz yalnızca gerekli olduğu ölçüde seyahatinizin tedarikçileri (havayolu, otel, transfer firması, rehber, balon işletmesi, sigorta) ve kanunen yetkili kurumlarla paylaşılır. Verilerinizi satmayız.',
          'Web sitesi formları e-posta kutumuza FormSubmit (formsubmit.co) hizmeti aracılığıyla iletilir. FormSubmit, WhatsApp (Meta), barındırma sağlayıcımız ve Google Fonts, verileri kendi gizlilik politikaları uyarınca yurt dışında işleyebilen üçüncü taraf hizmetlerdir.',
        ] },
        { h: '5. Tarayıcı depolaması', p: ['Site, tur ve destinasyon içeriklerini tarayıcınızda (local storage) saklar. Reklam veya analiz çerezi kullanılmaz. Saklanan veriyi tarayıcı ayarlarından silebilirsiniz.'] },
        { h: '6. Saklama süresi', p: ['Kişisel veriler yalnızca yukarıdaki amaçlar için gerekli süre ve mevzuatın öngördüğü süreler boyunca saklanır; sonrasında silinir veya anonimleştirilir.'] },
        { h: '7. Haklarınız', p: [`KVKK’nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme, erişme, düzeltilmesini veya silinmesini isteme, itiraz etme ve hukuka aykırı işleme nedeniyle zararın giderilmesini talep etme haklarına sahipsiniz. Başvurularınızı ${EMAIL} adresine iletebilirsiniz; 30 gün içinde yanıtlanır. Kişisel Verileri Koruma Kurulu’na şikâyet hakkınız saklıdır.`] },
      ],
    },
  },
  terms: {
    en: {
      title: 'Terms of Service',
      intro: 'These terms apply to your use of this website and to enquiries and bookings made with Voyra Tours.',
      sections: [
        { h: '1. Information on the website', p: ['Tour programmes, photos and prices are for information. Prices are per person unless stated otherwise and may change until your booking is confirmed. Other currencies are shown as estimates.'] },
        { h: '2. Booking', p: ['An enquiry is not a booking. A booking is made when we confirm availability and price in writing and the deposit is received. Your written confirmation sets out what is included and excluded.'] },
        { h: '3. Payment', p: ['A 25% deposit is required on confirmation. The balance can be settled before departure or on arrival, as stated in your confirmation.'] },
        { h: '4. Traveller responsibilities', list: [
          'Give correct names and details exactly as in your passport.',
          'Hold a valid passport, any required visa and suitable travel insurance.',
          'Tell us in advance about health conditions or mobility needs that may affect the tour.',
          'Be on time at pick-up points and follow safety instructions.',
        ] },
        { h: '5. Changes to the programme', p: ['Weather, flight schedules, site closures or safety reasons may require changes to the order or content of a programme. We will offer a comparable alternative where possible.'] },
        { h: '6. Third-party services and liability', p: ['Flights, hotels, balloon flights and similar services are performed by their operators under their own conditions. We are not responsible for events beyond our reasonable control (force majeure). Nothing in these terms limits rights you have under mandatory law.'] },
        { h: '7. Governing law', p: ['Turkish law applies. Consumers may apply to the consumer arbitration committees and consumer courts authorised by law.'] },
        { h: '8. Contact', p: [`${EMAIL} · ${PHONE}`] },
      ],
    },
    tr: {
      title: 'Kullanım Koşulları',
      intro: 'Bu koşullar, web sitesinin kullanımı ile Voyra Tours’a yapılan talep ve rezervasyonlar için geçerlidir.',
      sections: [
        { h: '1. Sitedeki bilgiler', p: ['Tur programları, görseller ve fiyatlar bilgilendirme amaçlıdır. Aksi belirtilmedikçe fiyatlar kişi başıdır ve rezervasyon onaylanana kadar değişebilir. Diğer para birimleri tahmini olarak gösterilir.'] },
        { h: '2. Rezervasyon', p: ['Bilgi talebi rezervasyon değildir. Rezervasyon, müsaitlik ve fiyatın yazılı olarak onaylanması ve ön ödemenin alınmasıyla kurulur. Dahil ve hariç hizmetler yazılı onayınızda belirtilir.'] },
        { h: '3. Ödeme', p: ['Onay sırasında %25 ön ödeme alınır. Bakiye, onay belgenizde belirtildiği şekilde seyahatten önce veya varışta ödenebilir.'] },
        { h: '4. Yolcunun sorumlulukları', list: [
          'İsim ve bilgileri pasaporttaki şekliyle doğru bildirmek.',
          'Geçerli pasaport, gerekli vize ve uygun seyahat sigortasına sahip olmak.',
          'Turu etkileyebilecek sağlık veya hareket kısıtlarını önceden bildirmek.',
          'Alınış noktalarında zamanında bulunmak ve güvenlik talimatlarına uymak.',
        ] },
        { h: '5. Program değişiklikleri', p: ['Hava koşulları, uçuş saatleri, ören yeri kapanışları veya güvenlik nedenleriyle programın sırası veya içeriği değişebilir. Mümkün olduğunda eşdeğer alternatif sunulur.'] },
        { h: '6. Üçüncü taraf hizmetler ve sorumluluk', p: ['Uçuş, konaklama, balon ve benzeri hizmetler ilgili işletmeciler tarafından kendi koşullarıyla sunulur. Makul kontrolümüz dışındaki olaylardan (mücbir sebep) sorumlu değiliz. Bu koşullar, emredici mevzuattan doğan haklarınızı sınırlamaz.'] },
        { h: '7. Uygulanacak hukuk', p: ['Türk hukuku uygulanır. Tüketiciler kanunen yetkili tüketici hakem heyetleri ve tüketici mahkemelerine başvurabilir.'] },
        { h: '8. İletişim', p: [`${EMAIL} · ${PHONE}`] },
      ],
    },
  },
  cancellation: {
    en: {
      title: 'Cancellation & Refund Policy',
      intro: 'The conditions below apply to cancellations of bookings made with Voyra Tours. Any special conditions written in your booking confirmation also apply.',
      sections: [
        { h: '1. Cancellation by the traveller', list: [
          '15 days or more before arrival: full refund of payments made, less non-refundable airline ticket fees.',
          'Less than 15 days before arrival: the conditions stated in your booking confirmation apply, taking into account costs already paid to airlines, hotels and other suppliers.',
        ] },
        { h: '2. Hot air balloon flights', p: ['If a balloon flight is cancelled because of weather or by the civil aviation authority, the balloon fee is refunded in full, or the flight is moved to the following morning if your itinerary allows.'] },
        { h: '3. Cancellation by Voyra Tours', p: ['If we have to cancel your tour, we will offer an alternative date or tour, or refund the amount you paid.'] },
        { h: '4. How to cancel', p: [`Send your cancellation in writing to ${EMAIL} or by WhatsApp to ${PHONE}. The date we receive it is the cancellation date.`] },
        { h: '5. Refunds', p: ['Refunds are made using the original payment method where possible. Bank processing times may vary. Your statutory consumer rights are not affected.'] },
      ],
    },
    tr: {
      title: 'İptal ve İade Koşulları',
      intro: 'Aşağıdaki koşullar Voyra Tours rezervasyonlarının iptalinde geçerlidir. Rezervasyon onayınızda yazılı özel koşullar ayrıca uygulanır.',
      sections: [
        { h: '1. Yolcu tarafından iptal', list: [
          'Varış tarihine 15 gün veya daha fazla kala: iade edilemeyen uçak bileti kesintileri dışında ödemelerin tamamı iade edilir.',
          'Varış tarihine 15 günden az kala: havayolu, otel ve diğer tedarikçilere yapılmış ödemeler dikkate alınarak rezervasyon onayınızdaki koşullar uygulanır.',
        ] },
        { h: '2. Sıcak hava balonu uçuşları', p: ['Uçuş hava koşulları veya sivil havacılık otoritesi kararıyla iptal edilirse balon ücreti tamamen iade edilir ya da programınız uygunsa uçuş ertesi sabaha alınır.'] },
        { h: '3. Voyra Tours tarafından iptal', p: ['Turu iptal etmemiz gerekirse alternatif tarih veya tur sunulur ya da ödediğiniz tutar iade edilir.'] },
        { h: '4. İptal bildirimi', p: [`İptal talebinizi ${EMAIL} adresine yazılı olarak veya ${PHONE} numarasına WhatsApp ile iletin. Bildirimin bize ulaştığı tarih iptal tarihidir.`] },
        { h: '5. İadeler', p: ['İadeler mümkün olduğunda ödemenin yapıldığı yöntemle yapılır. Banka işlem süreleri değişebilir. Yasal tüketici haklarınız saklıdır.'] },
      ],
    },
  },
};

export const LegalPage: React.FC<{ doc: LegalDoc; language: Language }> = ({ doc, language }) => {
  const c = CONTENT[doc][language];
  const isTr = language === 'tr';
  const others = (Object.keys(CONTENT) as LegalDoc[]).filter((d) => d !== doc);

  return (
    <div className="min-h-screen bg-[#f8fbfb] pb-24">
      <SEOHead title={c.title} description={c.intro} language={language} />
      <div className="bg-[#007f82] text-white py-14 px-4 sm:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold font-serif-luxury mb-3">{c.title}</h1>
          <p className="text-xs text-teal-100">
            {isTr ? `Son güncelleme: ${UPDATED.tr}` : `Last updated: ${UPDATED.en}`}
          </p>
        </div>
      </div>
      <article className="max-w-3xl mx-auto px-4 sm:px-8 pt-10 space-y-8 text-sm text-slate-700 leading-relaxed">
        <p>{c.intro}</p>
        {c.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-lg font-bold text-slate-900 mb-2">{s.h}</h2>
            {s.p?.map((t) => <p key={t} className="mb-2">{t}</p>)}
            {s.list && (
              <ul className="list-disc pl-5 space-y-1">
                {s.list.map((t) => <li key={t}>{t}</li>)}
              </ul>
            )}
          </section>
        ))}
        <nav className="flex flex-wrap gap-4 pt-6 border-t border-slate-200">
          {others.map((d) => (
            <Link key={d} to={`/${d}`} className="text-[#007f82] font-semibold hover:underline">
              {CONTENT[d][language].title}
            </Link>
          ))}
        </nav>
      </article>
    </div>
  );
};
