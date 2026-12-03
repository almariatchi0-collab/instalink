import heroImg from './assets/images/instalink-hero.jpg';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode, SVGProps } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpLeft,
  Check,
  CheckCheck,
  Copy,
  Link2,
  Menu,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { createProfileLink } from './utils/instagram';
import type { ProfileResult } from './utils/instagram';

type Profile = Extract<ProfileResult, { ok: true }>;
type ModalName = 'privacy' | 'about' | null;

function Instagram({ size = 24, strokeWidth = 1.8, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

const navigation = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'how-it-works', label: 'كيف يعمل؟' },
  { id: 'faq', label: 'الأسئلة الشائعة' },
];

const questions = [
  {
    question: 'أين أجد اسم المستخدم على إنستجرام؟',
    answer: 'افتح الملف الشخصي في إنستجرام. اسم المستخدم هو الاسم الإنجليزي أعلى الصفحة، مثل instagram، وليس اسم العرض أسفل الصورة. يمكنك نسخه كما هو، مع علامة @ أو بدونها.',
  },
  {
    question: 'هل أحتاج إلى تسجيل الدخول لاستخدام الأداة؟',
    answer: 'لا، الأداة مجانية ولا تحتاج إلى حساب أو تسجيل دخول. نحتاج فقط إلى اسم المستخدم لإنشاء الرابط، ولا نطلب كلمة مرورك أبداً.',
  },
  {
    question: 'هل يمكنني لصق رابط بدلاً من اسم المستخدم؟',
    answer: 'بالتأكيد. الصق رابط الملف الشخصي من instagram.com وسنستخرج منه اسم المستخدم وننشئ رابطاً نظيفاً بدون إضافات التتبع. روابط المنشورات والقصص لا تُستخدم هنا.',
  },
  {
    question: 'هل يعمل الرابط مع الحسابات الخاصة؟',
    answer: 'نعم، يمكن إنشاء رابط لأي اسم مستخدم، لكن مشاهدة محتوى الحساب الخاص تخضع لإعدادات إنستجرام وموافقة صاحب الحساب. الأداة تنشئ الرابط فقط ولا تتحقق من وجود الحساب أو تتجاوز خصوصيته.',
  },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand ${compact ? 'brand-compact' : ''}`}>
      <span className="brand-symbol"><Instagram size={23} strokeWidth={1.8} /></span>
      <span className="brand-type">
        <span>إنستا لينك</span>
        <span className="brand-latin" lang="en">INSTALINK</span>
      </span>
    </span>
  );
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function InfoModal({ name, onClose }: { name: Exclude<ModalName, null>; onClose: () => void }) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button, a[href]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
      previousFocus?.focus();
    };
  }, [onClose]);

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.section
        className="info-modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.2 }}
      >
        <button type="button" className="icon-button modal-close" onClick={onClose} aria-label="إغلاق النافذة"><X size={21} /></button>
        <span className="section-kicker">بكل وضوح</span>
        <h2 id="modal-title">{name === 'privacy' ? 'خصوصيتك، أولاً.' : 'تواصل أبسط، مع إنستا لينك.'}</h2>
        {name === 'privacy' ? (
          <div className="modal-copy">
            <p>تتم معالجة اسم المستخدم وإنشاء الرابط محلياً داخل متصفحك. لا نرسل الأسماء التي تدخلها إلى خادم، ولا نحفظها بعد إغلاق الصفحة.</p>
            <h3>بدون حسابات أو تتبّع</h3>
            <p>لا نطلب بيانات تسجيل الدخول، ولا نستخدم ملفات تعريف ارتباط أو أدوات تحليلات لتتبّع استخدامك للأداة.</p>
            <h3>عند فتح الرابط</h3>
            <p>ستنتقل إلى موقع إنستجرام، حيث تسري سياسة الخصوصية وشروط الاستخدام الخاصة به. إنستا لينك أداة مستقلة وغير تابعة لشركة Meta.</p>
          </div>
        ) : (
          <div className="modal-copy">
            <p>إنستا لينك أداة عربية بسيطة تختصر الطريق بين اسم المستخدم وملفه الشخصي على إنستجرام. أدخل الاسم، وانسخ الرابط أو افتحه مباشرة.</p>
            <h3>أداة بسيطة، بحدود واضحة</h3>
            <p>ننشئ الرابط اعتماداً على الاسم الذي تدخله. لا نبحث عن الأشخاص بأسمائهم الحقيقية، ولا نتحقق من وجود الحساب، ولا نعرض محتوى الحسابات الخاصة.</p>
            <p>هذه خدمة مجانية ومستقلة. Instagram وعلامته التجارية ملك لشركة Meta، ولا توجد علاقة رسمية بيننا وبينهما.</p>
          </div>
        )}
        <button type="button" className="secondary-button modal-done" onClick={onClose}>واضح، شكراً <Check size={17} /></button>
      </motion.section>
    </motion.div>
  );
}

async function copyToClipboard(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // The fallback also supports browsers that block the Clipboard API.
    }
  }
  const previousFocus = document.activeElement as HTMLElement | null;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.cssText = 'position:fixed;opacity:0;inset:0;pointer-events:none';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  previousFocus?.focus({ preventScroll: true });
  if (!copied) throw new Error('Clipboard is not available');
}

export default function App() {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const [modal, setModal] = useState<ModalName>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const shouldFocusForm = useRef(false);
  const reducedMotion = useReducedMotion();
  const closeModal = useCallback(() => setModal(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (profile) resultRef.current?.focus({ preventScroll: true });
      else if (shouldFocusForm.current) {
        inputRef.current?.focus({ preventScroll: true });
        shouldFocusForm.current = false;
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [profile]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: '-15% 0px -55% 0px', threshold: 0 },
    );
    navigation.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const closeMenu = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeMenu);
    return () => window.removeEventListener('keydown', closeMenu);
  }, []);

  const generateLink = (value: string) => {
    const result = createProfileLink(value);
    if (!result.ok) {
      setError(result.error);
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    setError('');
    setCopied(false);
    setProfile(result);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    generateLink(username);
  };

  const resetForm = () => {
    shouldFocusForm.current = true;
    setUsername('');
    setError('');
    setCopied(false);
    setProfile(null);
  };

  const focusTool = () => {
    setMenuOpen(false);
    document.getElementById('home')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
    if (profile) resetForm();
    else inputRef.current?.focus({ preventScroll: true });
  };

  const handleCopy = async () => {
    if (!profile) return;
    try {
      await copyToClipboard(profile.url);
      setCopied(true);
      setToast('تم نسخ الرابط. أصبح جاهزاً للمشاركة.');
    } catch {
      setToast('تعذّر النسخ تلقائياً. يمكنك تحديد الرابط ونسخه يدوياً.');
    }
  };

  const handleShare = async () => {
    if (!profile) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: `@${profile.username} على إنستجرام`, url: profile.url });
      } catch (shareError) {
        if (shareError instanceof Error && shareError.name === 'AbortError') return;
        await handleCopy();
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="site-shell" dir="rtl">
        <a className="skip-link" href="#username-form">انتقل إلى أداة إنشاء الرابط</a>

        <header className="site-header">
          <div className="container header-inner">
            <a href="#home" className="brand-link" aria-label="إنستا لينك، الصفحة الرئيسية" onClick={() => setMenuOpen(false)}><Brand /></a>
            <nav className="desktop-nav" aria-label="التنقل الرئيسي">
              {navigation.map(({ id, label }) => (
                <a key={id} href={`#${id}`} className={activeSection === id ? 'nav-link active' : 'nav-link'} aria-current={activeSection === id ? 'location' : undefined}>{label}</a>
              ))}
            </nav>
            <div className="header-actions">
              <button type="button" className="nav-cta" onClick={focusTool}>أنشئ رابطك <ArrowUpLeft size={17} /></button>
              <button type="button" className="icon-button menu-toggle" aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={23} /> : <Menu size={23} />}</button>
            </div>
          </div>
          <AnimatePresence>
            {menuOpen && (
              <motion.nav id="mobile-navigation" className="mobile-nav" aria-label="قائمة التنقل" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                {navigation.map(({ id, label }) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}<ArrowUpLeft size={16} /></a>)}
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main>
          <section id="home" className="hero" aria-labelledby="hero-title">
            <motion.div className="hero-visual" aria-hidden="true" initial={{ opacity: 0, scale: 1.035 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, ease: 'easeOut' }}>
              <div className="hero-image-float"><img src={heroImg} alt="" fetchPriority="high" width="1536" height="864" /></div>
            </motion.div>
            <div className="hero-shade" aria-hidden="true" />

            <div className="container hero-inner">
              <div className="hero-content">
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.12 }}>
                  <div className="hero-eyebrow"><span />روابط أقرب. تواصل أسهل.</div>
                  <h1 id="hero-title">إنستا <span className="gradient-text">لينك</span><span className="title-period">.</span></h1>
                  <p className="hero-headline">اسم واحد، ورابط يوصلك.</p>
                  <p className="hero-description">حوّل أي اسم مستخدم إلى رابط مباشر على إنستجرام،<br className="desktop-break" /> بخطوة واحدة وبدون أي تعقيد.</p>
                </motion.div>

                <motion.div id="username-form" className="tool-area" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}>
                  <AnimatePresence mode="wait" initial={false}>
                    {!profile ? (
                      <motion.form key="form" className="username-form" onSubmit={handleSubmit} noValidate initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
                        <div className="input-label-row">
                          <label htmlFor="instagram-username">اسم المستخدم على إنستجرام</label>
                          <button type="button" className="example-button" onClick={() => { setUsername('instagram'); generateLink('instagram'); }}>جرّب مثالاً <ArrowUpLeft size={12} /></button>
                        </div>
                        <div className={`username-field ${error ? 'field-error' : ''}`} dir="ltr">
                          <span className="at-prefix" aria-hidden="true">@</span>
                          <input ref={inputRef} id="instagram-username" name="username" type="text" value={username} onChange={(event) => { setUsername(event.target.value); if (error) setError(''); }} placeholder="username" aria-label="اسم المستخدم على إنستجرام" aria-invalid={Boolean(error)} aria-describedby="username-help" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={500} enterKeyHint="go" />
                          {username ? <button type="button" className="input-clear" onClick={() => { setUsername(''); setError(''); inputRef.current?.focus(); }} aria-label="مسح اسم المستخدم"><X size={18} /></button> : <Instagram className="input-instagram" size={20} strokeWidth={1.6} aria-hidden="true" />}
                        </div>
                        <p id="username-help" className={`field-help ${error ? 'error-message' : ''}`} role={error ? 'alert' : undefined}>{error || <>اكتب الاسم مع أو بدون <bdi className="inline-at">@</bdi>، أو الصق رابط الملف الشخصي.</>}</p>
                        <motion.button type="submit" className="primary-button create-button" whileHover={{ y: -2 }} whileTap={{ scale: 0.985 }}>إنشاء رابط الملف الشخصي <ArrowLeft size={19} strokeWidth={1.7} /></motion.button>
                        <p className="privacy-note"><ShieldCheck size={14} strokeWidth={1.6} />بدون تسجيل دخول. بياناتك تبقى لك.</p>
                      </motion.form>
                    ) : (
                      <motion.div key="result" className="profile-result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                        <div className="result-heading-row">
                          <h2 ref={resultRef} tabIndex={-1}><span className="success-mark"><Check size={14} /></span>رابطك جاهز!</h2>
                          <span className="result-username" dir="ltr">@{profile.username}</span>
                        </div>
                        <div className="result-url" dir="ltr"><Link2 size={18} /><a href={profile.url} target="_blank" rel="noopener noreferrer" title={profile.url}>{profile.url}</a></div>
                        <div className="result-actions">
                          <a className="primary-button open-profile" href={profile.url} target="_blank" rel="noopener noreferrer">فتح الملف الشخصي <ArrowUpLeft size={18} /></a>
                          <button type="button" className={`secondary-button copy-button ${copied ? 'is-copied' : ''}`} onClick={handleCopy}>{copied ? <CheckCheck size={17} /> : <Copy size={17} />}{copied ? 'تم النسخ' : 'نسخ الرابط'}</button>
                        </div>
                        <p className="result-disclaimer">ننشئ الرابط فقط، ولا نتحقق من وجود الحساب.</p>
                        <div className="result-bottom-row">
                          <button type="button" className="text-button" onClick={resetForm}><RotateCcw size={14} />إنشاء رابط آخر</button>
                          <button type="button" className="text-button" onClick={handleShare}><Share2 size={14} />مشاركة الرابط</button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>
            <a href="#how-it-works" className="hero-scroll" aria-label="اكتشف كيف يعمل الموقع"><span /><span>بسيطة من أول خطوة</span></a>
          </section>

          <section id="how-it-works" className="how-section" aria-labelledby="how-title">
            <div className="container">
              <Reveal className="section-heading centered-heading">
                <span className="section-kicker">من الاسم إلى الحساب</span>
                <h2 id="how-title">ثلاث خطوات. <span>وباقي الحكاية عندك.</span></h2>
              </Reveal>
              <div className="steps">
                <Reveal className="step" delay={0.05}>
                  <span className="step-number" aria-hidden="true">01</span>
                  <div className="step-content"><h3>اكتب اسم المستخدم</h3><p>أدخل اسم الحساب الذي تبحث عنه،<br />مع علامة @ أو بدونها.</p></div>
                </Reveal>
                <Reveal className="step" delay={0.15}>
                  <span className="step-number" aria-hidden="true">02</span>
                  <div className="step-content"><h3>أنشئ الرابط</h3><p>بنقرة واحدة، يتحوّل اسم المستخدم<br />إلى رابط مباشر وجاهز للاستخدام.</p></div>
                </Reveal>
                <Reveal className="step" delay={0.25}>
                  <span className="step-number" aria-hidden="true">03</span>
                  <div className="step-content"><h3>افتحه أو شاركه</h3><p>انتقل إلى الملف الشخصي، أو انسخ<br />الرابط وشاركه أينما تحب.</p></div>
                </Reveal>
              </div>
            </div>
          </section>

          <section id="faq" className="faq-section" aria-labelledby="faq-title">
            <div className="container faq-layout">
              <Reveal className="faq-intro">
                <span className="section-kicker">لأن الوضوح يهمّنا</span>
                <h2 id="faq-title">أسئلة صغيرة.<br /><span className="muted-heading">إجابات واضحة.</span></h2>
                <p>كل ما تحتاج معرفته، قبل أول رابط.</p>
                <span className="faq-decoration" aria-hidden="true"><Link2 size={33} strokeWidth={1.1} /></span>
              </Reveal>
              <Reveal className="faq-list" delay={0.12}>
                {questions.map(({ question, answer }, index) => (
                  <div className={`faq-item ${openQuestion === index ? 'is-open' : ''}`} key={question}>
                    <h3><button className="faq-trigger" type="button" id={`question-${index}`} aria-expanded={openQuestion === index} aria-controls={`answer-${index}`} onClick={() => setOpenQuestion(openQuestion === index ? null : index)}><span>{question}</span><Plus size={19} strokeWidth={1.5} className="faq-plus" /></button></h3>
                    <AnimatePresence initial={false}>
                      {openQuestion === index && <motion.div id={`answer-${index}`} role="region" aria-labelledby={`question-${index}`} className="faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}><p>{answer}</p></motion.div>}
                    </AnimatePresence>
                  </div>
                ))}
              </Reveal>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="container">
            <div className="footer-top">
              <a className="brand-link" href="#home" aria-label="إنستا لينك، العودة إلى الأعلى"><Brand compact /></a>
              <p>مسافة أقل. تواصل أكثر.</p>
              <div className="footer-links"><button type="button" onClick={() => setModal('about')}>عن إنستا لينك</button><button type="button" onClick={() => setModal('privacy')}>الخصوصية</button></div>
            </div>
            <div className="footer-bottom"><p>© {new Date().getFullYear()} إنستا لينك. بكل بساطة، لك.</p><p>أداة مستقلة، غير تابعة لـ <span lang="en">Instagram</span> أو <span lang="en">Meta.</span></p></div>
          </div>
        </footer>

        <div className="toast-region" role="status" aria-live="polite" aria-atomic="true"><AnimatePresence>{toast && <motion.div className="toast" key={toast} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><Link2 size={17} /><span>{toast}</span><button className="icon-button" type="button" onClick={() => setToast('')} aria-label="إغلاق الإشعار"><X size={15} /></button></motion.div>}</AnimatePresence></div>
        <AnimatePresence>{modal && <InfoModal name={modal} onClose={closeModal} />}</AnimatePresence>
      </div>
    </MotionConfig>
  );
}
