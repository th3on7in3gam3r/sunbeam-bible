import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { BIBLE_STORIES } from '../data/stories';
import { FamilyState } from '../types/bible';
import certificateArt from '../assets/parent/certificate.webp';
import { t, useLang } from '../i18n';

const AWARD_TITLES = [
  'Bright Bible Explorer',
  'Kind Heart Reader',
  'Super Star Listener',
  'Memory Verse Champion',
  'Joyful Story Artist',
];

interface PrintableAwardProps {
  family: FamilyState;
}

const W = 1524; // 3× the artwork, so the PNG is sharp
const H = 765;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function PrintableAward({ family }: PrintableAwardProps) {
  const lang = useLang();
  const [awardTitle, setAwardTitle] = useState(AWARD_TITLES[0]);
  const [parentNote, setParentNote] = useState(() => t('You’re growing in God’s Word! Keep exploring His amazing story!'));

  const childName = family.controls.childName;
  const completedStories = BIBLE_STORIES.filter((s) => family.storyProgress[s.id]?.completed).length;
  const versesSolved = new Set(family.completedVerseIds).size;
  // Kiswahili month names; browsers have no Luganda month names, so Luganda uses numbers.
  const dateLabel =
    lang === 'lg'
      ? new Date().toLocaleDateString('en-GB')
      : new Date().toLocaleDateString(lang === 'sw' ? 'sw' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const stats = [
    { value: completedStories, label: t('stories') },
    { value: family.totalStars, label: t('stars') },
    { value: versesSolved, label: t('verses') },
  ];

  const handleDownloadPng = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    try {
      await document.fonts?.ready;
    } catch {
      /* fonts are a nicety */
    }
    const bg = await loadImage(certificateArt);
    ctx.drawImage(bg, 0, 0, W, H);
    const serif = '"Sunbeam Fraunces", Georgia, serif';
    const sans = '"Sunbeam Nunito", system-ui, sans-serif';
    const ink = '#173d2b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = ink;
    ctx.font = `700 92px ${serif}`;
    ctx.fillText(t(awardTitle), W / 2, 205, W * 0.66);

    ctx.fillStyle = '#3c4a3f';
    ctx.font = `italic 44px ${serif}`;
    ctx.fillText(t('Presented to'), W / 2, 262);

    // ribbon
    const rw = Math.min(W * 0.56, Math.max(W * 0.34, ctx.measureText(childName).width + 300));
    const rx = W / 2 - rw / 2;
    const ry = 290;
    const rh = 92;
    const grad = ctx.createLinearGradient(0, ry, 0, ry + rh);
    grad.addColorStop(0, '#fae7b3');
    grad.addColorStop(1, '#f1cf7c');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + rw, ry);
    ctx.lineTo(rx + rw - 30, ry + rh / 2);
    ctx.lineTo(rx + rw, ry + rh);
    ctx.lineTo(rx, ry + rh);
    ctx.lineTo(rx + 30, ry + rh / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = `700 70px ${serif}`;
    ctx.fillText(childName, W / 2, ry + 68, rw - 110);

    stats.forEach((st, i) => {
      const x = W / 2 + (i - 1) * 200;
      ctx.fillStyle = ink;
      ctx.font = `800 60px ${sans}`;
      ctx.fillText(String(st.value), x, 462);
      ctx.fillStyle = '#3c4a3f';
      ctx.font = `34px ${sans}`;
      ctx.fillText(st.label, x, 502);
      if (i < 2) {
        ctx.strokeStyle = '#b98d3f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 100, 420);
        ctx.lineTo(x + 100, 510);
        ctx.stroke();
      }
    });

    if (parentNote.trim()) {
      ctx.fillStyle = '#4b5a4e';
      ctx.font = `italic 32px ${serif}`;
      ctx.fillText(`“${parentNote.trim().slice(0, 90)}”`, W / 2, 556, W * 0.7);
    }

    ctx.strokeStyle = '#6d6a5c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.11, H * 0.86);
    ctx.lineTo(W * 0.32, H * 0.86);
    ctx.moveTo(W * 0.68, H * 0.86);
    ctx.lineTo(W * 0.89, H * 0.86);
    ctx.stroke();
    ctx.fillStyle = '#4b5a4e';
    ctx.font = `italic 28px ${serif}`;
    ctx.fillText(t('Parent Signature'), W * 0.215, H * 0.86 + 36);
    ctx.fillText(dateLabel, W * 0.785, H * 0.86 + 36);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `sunbeam-award-${childName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();
  };

  const handlePrint = () => {
    document.body.classList.add('sb-print-award');
    const done = () => {
      document.body.classList.remove('sb-print-award');
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    window.print();
    window.setTimeout(done, 1500);
  };

  return (
    <section className="sbp-card" aria-label={t('Star Award Certificate')}>
      <div className="sbp-card-title">
        <h2>{t('Star Award Certificate')}</h2>
      </div>

      <div className="sbp-cert sb-award-print" style={{ backgroundImage: `url(${certificateArt})` }}>
        <div className="sbp-cert-in">
          <h3 style={t(awardTitle).length > 24 ? { fontSize: `${Math.max(3.6, 5.7 * (24 / t(awardTitle).length))}cqw` } : undefined}>{t(awardTitle)}</h3>
          <em>{t('Presented to')}</em>
          <div className="sbp-cert-ribbon">{childName}</div>
          <div className="sbp-cert-stats">
            {stats.map((st) => (
              <div key={st.label}>
                <b>{st.value}</b>
                <span>{st.label}</span>
              </div>
            ))}
          </div>
          {parentNote.trim() && <p className="sbp-cert-note">“{parentNote.trim()}”</p>}
        </div>
        <span className="sbp-cert-sign is-left">{t('Parent Signature')}</span>
        <span className="sbp-cert-sign is-right">{dateLabel}</span>
      </div>

      <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
        <div className="sbp-field-row sbp-award-row">
          <label htmlFor="award-title" className="sbp-label" style={{ fontSize: 15, fontWeight: 600 }}>
            {t('Award title')}
          </label>
          <select id="award-title" className="sbp-select" value={awardTitle} onChange={(e) => setAwardTitle(e.target.value)}>
            {AWARD_TITLES.map((title) => (
              <option key={title} value={title}>
                {t(title)}
              </option>
            ))}
          </select>
        </div>
        <div className="sbp-field-row sbp-award-row">
          <label htmlFor="award-note" className="sbp-label" style={{ fontSize: 15, fontWeight: 600 }}>
            {t('Parent encouragement note')}
          </label>
          <textarea
            id="award-note"
            className="sbp-input"
            rows={3}
            maxLength={90}
            value={parentNote}
            onChange={(e) => setParentNote(e.target.value)}
            placeholder={t('Write a proud note…')}
            style={{ resize: 'vertical' }}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 4 }}>
          <button type="button" className="sbp-btn sbp-btn-primary" onClick={() => void handleDownloadPng()}>
            <Download aria-hidden="true" /> {t('Download PNG')}
          </button>
          <button type="button" className="sbp-btn" onClick={handlePrint}>
            <Printer aria-hidden="true" /> {t('Print award')}
          </button>
        </div>
      </div>
    </section>
  );
}
