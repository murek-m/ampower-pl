(() => {
  function initialize() {
    document.querySelectorAll('.field select').forEach(select => {
      const description = document.createElement('p');
      description.className = 'selected-description';
      description.id = select.id + '-selected-description';
      select.insertAdjacentElement('afterend', description);
      select.setAttribute('aria-describedby', [select.getAttribute('aria-describedby'), description.id].filter(Boolean).join(' '));
      const update = () => {
        description.textContent = select.selectedOptions[0]?.textContent || '';
      };
      update();
      select.addEventListener('change', update);
      select.form?.addEventListener('reset', () => setTimeout(update, 0));
      new MutationObserver(update).observe(select, { attributes: true, attributeFilter: ['disabled'] });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
})();
