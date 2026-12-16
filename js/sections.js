/* Copied from the {% javascript %} tags in sections/ by scripts/build-preview.mjs. Do not edit. */

/* ssp-announcement-marquee.liquid */
if (!customElements.get('ssp-marquee')) {
  customElements.define(
    'ssp-marquee',
    class SspMarquee extends HTMLElement {
      connectedCallback() {
        if (this.dataset.sspReady) return;
        this.dataset.sspReady = 'true';
        this.toggle = this.querySelector('.ssp-marquee__toggle');
        if (this.toggle) {
          this.toggle.addEventListener('click', () => this.setPaused(!this.hasAttribute('data-paused')));
        }
        // Hold still while a message is selected in the theme editor.
        this.addEventListener('shopify:block:select', () => this.setPaused(true));
        this.addEventListener('shopify:block:deselect', () => this.setPaused(false));
      }

      setPaused(paused) {
        this.toggleAttribute('data-paused', paused);
        if (!this.toggle) return;
        this.toggle.setAttribute('aria-pressed', String(paused));
        this.toggle.setAttribute('aria-label', paused ? 'Play announcements' : 'Pause announcements');
      }
    }
  );
}

/* ssp-before-after.liquid */
if (!customElements.get('ssp-before-after')) {
  customElements.define(
    'ssp-before-after',
    class SspBeforeAfter extends HTMLElement {
      connectedCallback() {
        if (this.range) return;
        this.range = this.querySelector('.ssp-ba__range');
        if (!this.range) return;
        this.label = this.range.dataset.beforeLabel || 'Before';
        this.range.addEventListener('input', () => this.update());
        this.update();
      }

      update() {
        const value = this.range.value;
        this.style.setProperty('--ssp-ba-position', `${value}%`);
        this.range.setAttribute('aria-valuetext', `${this.label} ${value}%`);
      }
    }
  );
}

/* ssp-collection-tabs.liquid */
if (!customElements.get('ssp-tabs')) {
  customElements.define(
    'ssp-tabs',
    class SspTabs extends HTMLElement {
      connectedCallback() {
        if (this.tabs) return;
        this.tabs = Array.from(this.querySelectorAll('[role="tab"]'));
        if (this.tabs.length === 0) return;
        this.tabs.forEach((tab) => {
          tab.addEventListener('click', () => this.select(tab));
          tab.addEventListener('keydown', (event) => this.onKeydown(event, tab));
        });
        this.addEventListener('shopify:block:select', (event) => {
          if (this.tabs.includes(event.target)) this.select(event.target);
        });
      }

      select(tab, focus) {
        this.tabs.forEach((other) => {
          const selected = other === tab;
          other.setAttribute('aria-selected', String(selected));
          other.tabIndex = selected ? 0 : -1;
          const panel = document.getElementById(other.getAttribute('aria-controls'));
          if (panel) panel.hidden = !selected;
        });
        if (focus) tab.focus();
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }

      onKeydown(event, tab) {
        const rtl = getComputedStyle(this).direction === 'rtl';
        const index = this.tabs.indexOf(tab);
        const last = this.tabs.length - 1;
        let next = null;
        if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = index === last ? 0 : index + 1;
        if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) next = index === 0 ? last : index - 1;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = last;
        if (next === null) return;
        event.preventDefault();
        this.select(this.tabs[next], true);
      }
    }
  );
}

/* ssp-countdown-banner.liquid */
if (!customElements.get('ssp-countdown')) {
  customElements.define(
    'ssp-countdown',
    class SspCountdown extends HTMLElement {
      connectedCallback() {
        if (this.timer || this.hasAttribute('data-ended')) return;
        this.end = Date.parse(this.dataset.end);
        if (Number.isNaN(this.end)) return;
        this.values = {};
        this.querySelectorAll('[data-unit]').forEach((el) => {
          this.values[el.dataset.unit] = el;
        });
        this.tick();
        this.timer = window.setInterval(() => this.tick(), 1000);
      }

      disconnectedCallback() {
        window.clearInterval(this.timer);
        this.timer = null;
      }

      tick() {
        const left = Math.max(0, this.end - Date.now());
        const total = Math.floor(left / 1000);
        // Without a seconds box, round minutes up so "00 min" never shows while time is left.
        const showSeconds = 'seconds' in this.values;
        const rounded = showSeconds ? total : Math.ceil(total / 60) * 60;
        const parts = {
          days: Math.floor(rounded / 86400),
          hours: Math.floor((rounded % 86400) / 3600),
          minutes: Math.floor((rounded % 3600) / 60),
          seconds: rounded % 60,
        };
        for (const [unit, el] of Object.entries(this.values)) {
          const text = String(parts[unit]).padStart(2, '0');
          if (el.textContent !== text) el.textContent = text;
        }
        if (left === 0) this.finish();
      }

      finish() {
        window.clearInterval(this.timer);
        this.setAttribute('data-ended', '');
        const designMode = window.Shopify && window.Shopify.designMode;
        if (this.dataset.afterEnd === 'hide' && !designMode) {
          (this.closest('.shopify-section') || this).hidden = true;
          return;
        }
        const timer = this.querySelector('.ssp-countdown__timer');
        const message = this.querySelector('.ssp-countdown__ended');
        if (timer) timer.hidden = true;
        if (message) message.hidden = false;
      }
    }
  );
}

/* ssp-faq-accordion.liquid */
if (!customElements.get('ssp-accordion')) {
  customElements.define(
    'ssp-accordion',
    class SspAccordion extends HTMLElement {
      connectedCallback() {
        if (this.items) return;
        this.items = Array.from(this.querySelectorAll('details'));
        // Fallback for browsers that ignore the `name` attribute on <details>.
        this.items.forEach((item) => {
          item.addEventListener('toggle', () => {
            if (!item.open || !this.hasAttribute('data-exclusive')) return;
            this.items.forEach((other) => {
              if (other !== item && other.open) other.open = false;
            });
          });
        });
        this.addEventListener('shopify:block:select', (event) => {
          const item = event.target.closest('details');
          if (item) item.open = true;
        });
      }
    }
  );
}

/* ssp-newsletter-discount.liquid */
if (!customElements.get('ssp-newsletter')) {
  customElements.define(
    'ssp-newsletter',
    class SspNewsletter extends HTMLElement {
      connectedCallback() {
        if (this.ready) return;
        this.ready = true;
        const success = this.querySelector('[data-ssp-success]');
        const form = this.querySelector('form');
        // After the redirect back from Shopify, move focus to the result.
        if (success && form && window.location.hash === `#${form.id}`) {
          success.focus();
        }
        const copy = this.querySelector('[data-ssp-copy]');
        if (copy) copy.addEventListener('click', () => this.copyCode(copy));
      }

      async copyCode(button) {
        const input = this.querySelector('.ssp-news__code');
        const status = this.querySelector('[data-ssp-copied]');
        let copied = false;
        try {
          await navigator.clipboard.writeText(input.value);
          copied = true;
        } catch (error) {
          input.select();
          copied = document.execCommand && document.execCommand('copy');
        }
        const original = button.dataset.label || button.textContent;
        button.dataset.label = original;
        button.textContent = copied ? 'Copied' : 'Press Ctrl+C';
        if (status) status.textContent = copied ? `Code ${input.value} copied` : 'Select the code and copy it';
        window.setTimeout(() => {
          button.textContent = original;
        }, 2500);
      }
    }
  );
}

/* ssp-testimonials-slider.liquid */
if (!customElements.get('ssp-slider')) {
  customElements.define(
    'ssp-slider',
    class SspSlider extends HTMLElement {
      connectedCallback() {
        if (this.track) return;
        this.track = this.querySelector('[data-ssp-track]');
        if (!this.track) return;
        this.slides = Array.from(this.track.children);
        this.prevButton = this.querySelector('[data-ssp-prev]');
        this.nextButton = this.querySelector('[data-ssp-next]');
        this.status = this.querySelector('[data-ssp-status]');
        this.update = this.update.bind(this);
        this.onScroll = () => {
          window.cancelAnimationFrame(this.frame);
          this.frame = window.requestAnimationFrame(this.update);
        };

        if (this.prevButton) this.prevButton.addEventListener('click', () => this.go(-1));
        if (this.nextButton) this.nextButton.addEventListener('click', () => this.go(1));
        this.track.addEventListener('scroll', this.onScroll, { passive: true });
        this.track.addEventListener('keydown', (event) => this.onKeydown(event));
        this.addEventListener('shopify:block:select', (event) => {
          const index = this.slides.indexOf(event.target);
          if (index > -1) this.scrollToSlide(index, false);
        });
        window.addEventListener('resize', this.onScroll);
        this.update();
      }

      disconnectedCallback() {
        window.removeEventListener('resize', this.onScroll);
      }

      get isRtl() {
        return getComputedStyle(this.track).direction === 'rtl';
      }

      get step() {
        if (this.slides.length < 2) return this.track.clientWidth || 1;
        return Math.abs(this.slides[1].offsetLeft - this.slides[0].offsetLeft) || 1;
      }

      get perView() {
        return Math.max(1, Math.round((this.track.clientWidth + 1) / this.step));
      }

      get maxIndex() {
        return Math.max(0, this.slides.length - this.perView);
      }

      get index() {
        return Math.min(this.maxIndex, Math.round(Math.abs(this.track.scrollLeft) / this.step));
      }

      go(delta) {
        this.scrollToSlide(this.index + delta);
      }

      scrollToSlide(index, focusTrack) {
        const target = Math.max(0, Math.min(this.maxIndex, index));
        const offset = this.slides[target].offsetLeft - this.slides[0].offsetLeft;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.track.scrollTo({ left: offset, behavior: reduce ? 'auto' : 'smooth' });
        if (focusTrack) this.track.focus();
      }

      onKeydown(event) {
        const forward = this.isRtl ? 'ArrowLeft' : 'ArrowRight';
        const back = this.isRtl ? 'ArrowRight' : 'ArrowLeft';
        let target = null;
        if (event.key === forward) target = this.index + 1;
        if (event.key === back) target = this.index - 1;
        if (event.key === 'Home') target = 0;
        if (event.key === 'End') target = this.maxIndex;
        if (target === null) return;
        event.preventDefault();
        this.scrollToSlide(target);
      }

      update() {
        const index = this.index;
        const max = this.maxIndex;
        this.toggleAttribute('data-static', max === 0);
        if (this.prevButton) this.prevButton.disabled = index <= 0;
        if (this.nextButton) this.nextButton.disabled = index >= max;
        if (this.status) {
          const text = `${index + 1} / ${max + 1}`;
          if (this.status.textContent !== text) this.status.textContent = text;
        }
      }
    }
  );
}

/* ssp-video-poster.liquid */
if (!customElements.get('ssp-video')) {
  customElements.define(
    'ssp-video',
    class SspVideo extends HTMLElement {
      connectedCallback() {
        if (this.poster) return;
        this.poster = this.querySelector('.ssp-video__poster');
        this.template = this.querySelector('template');
        if (!this.poster || !this.template) return;
        this.poster.addEventListener('click', () => this.play(), { once: true });
      }

      play() {
        const frame = this.querySelector('.ssp-video__frame');
        frame.appendChild(this.template.content.cloneNode(true));
        const media = frame.querySelector('.ssp-video__media');
        this.poster.remove();
        if (!media) return;
        if (media.tagName === 'VIDEO') {
          media.setAttribute('playsinline', '');
          const started = media.play();
          if (started && started.catch) started.catch(() => {});
        } else {
          media.setAttribute('tabindex', '-1');
        }
        media.focus();
      }
    }
  );
}
