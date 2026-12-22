import React from 'react';
import { ShieldCheck, HeartHandshake, Sparkles, Building2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { language, t } = useApp();

  return (
    <footer className="bg-slate-950 border-t border-slate-900 mt-auto py-10 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-sm">
                و
              </div>
              <span className="text-sm font-bold text-white">Wasla — SignConnect DZ</span>
            </div>
            <p className="text-slate-400 max-w-md leading-relaxed">
              {language === 'ar'
                ? 'منظومة الذكاء الاصطناعي والتجسيد الثلاثي الأبعاد لتسهيل التواصل المتبادل بين المواطنين الصم وأعوان الاستقبال في الإدارات والمؤسسات العمومية الجزائرية.'
                : 'Système d\'assistance intelligent et d\'animation 3D facilitant la communication bidirectionnelle entre usagers sourds et agents des services publics en Algérie.'}
            </p>
            <div className="flex items-center gap-2 text-emerald-400 text-[11px] font-medium pt-1">
              <ShieldCheck size={14} />
              <span>{t.accessibility.privacyPromise}</span>
            </div>
          </div>

          {/* Institutions Target */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">
              {language === 'ar' ? 'المؤسسات المستهدفة' : 'Institutions Cibles'}
            </span>
            <ul className="space-y-1.5 text-slate-400 text-xs">
              <li className="flex items-center gap-1.5">
                <Building2 size={13} className="text-blue-400" />
                <span>{language === 'ar' ? 'مصالح الحالة المدنية (البلديات)' : 'Mairies & État Civil (Baladiya)'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Building2 size={13} className="text-blue-400" />
                <span>{language === 'ar' ? 'دوائر الجوازات والبطاقات البيومترية' : 'Daïras (Passeports & CNI)'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Building2 size={13} className="text-blue-400" />
                <span>{language === 'ar' ? 'مكاتب بريد الجزائر (Algérie Poste)' : 'Bureaux d\'Algérie Poste'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Building2 size={13} className="text-blue-400" />
                <span>{language === 'ar' ? 'صناديق الضمان الاجتماعي (CNAS / CASNOS)' : 'Caisses de Sécurité Sociale (CNAS)'}</span>
              </li>
            </ul>
          </div>

          {/* Ethical AI & Academic Notice */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">
              {language === 'ar' ? 'المعايير والاعتماد' : 'Normes & Éthique'}
            </span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {language === 'ar'
                ? 'مشروع أكاديمي تطبيقي يعتمد قاموس لغة الإشارة الجزائرية (LSA) مع التزام كامل بالشفافية البرمجية وعدم توليد تنبؤات وهمية.'
                : 'Projet d\'innovation publique conforme à la Langue des Signes Algérienne (LSA) garantissant une transparence totale des modèles IA.'}
            </p>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300">
              <Sparkles size={11} className="text-cyan-400" />
              <span>PWA Ready & Offline Supported</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <span>© 2026 Wasla — SignConnect DZ. Tous droits réservés.</span>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Made with</span>
            <HeartHandshake size={14} className="text-red-400 mx-0.5" />
            <span>for Algerian Deaf Accessibility</span>
          </div>
        </div>
      </div>
    </footer>
  );
};