'use strict';
// Only these question-based playbooks use this additional control.
const questionList = document.getElementById('assayList');
questionList.addEventListener('click', event => {
  const button = event.target.closest('[data-close-question]');
  if (!button) return;
  const card = button.closest('details');
  card.open = false;
  card.querySelector('summary').focus({preventScroll:true});
  card.scrollIntoView({block:'start'});
});

// A method saved in an old bookmark can belong to a filtered-out question.
window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  const card = target?.closest('#assayList details.hidden');
  if (!card) return;
  document.querySelector('#assayFilters [data-filter="all"]').click();
  card.open = true;
  target.scrollIntoView({block:'start'});
});
