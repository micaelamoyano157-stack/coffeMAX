'use strict';

const builder = document.querySelector('#coffee-builder');
if (builder) {
  const money = value => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(value);
  const selected = name => builder.querySelector(`input[name="${name}"]:checked`);
  const labels = {
    leche: { entera: 'entera', avena: 'avena', almendra: 'almendras', coco: 'coco', sin: 'sin leche' },
    intensidad: { suave: 'suave', medio: 'equilibrada', fuerte: 'intensa' },
    estilo: { latte: 'latte', capuchino: 'capuchino', mocha: 'mocha', blanco: 'mocha blanco', americano: 'americano', flat: 'flat white' },
    sabor: { vainilla: 'vainilla', caramelo: 'caramelo', avellana: 'avellana', canela: 'canela', chocolate: 'chocolate', ninguno: 'sin extra' }
  };
  const glass = document.querySelector('#coffee-glass');
  const summary = {
    milk: document.querySelector('#summary-milk'), strength: document.querySelector('#summary-strength'),
    style: document.querySelector('#summary-style'), flavor: document.querySelector('#summary-flavor'),
    accompaniments: document.querySelector('#summary-accompaniments')
  };
  const styleNames = { latte: 'Latte', capuchino: 'Capuchino', mocha: 'Mocha', blanco: 'Mocha blanco', americano: 'Americano', flat: 'Flat white' };

  function update() {
    const milk = selected('leche');
    const strength = selected('intensidad');
    const style = selected('estilo');
    const flavor = selected('sabor');
    const coffeeQty = Math.max(1, Math.min(20, Number(document.querySelector('#coffee-qty').value) || 1));
    document.querySelector('#coffee-qty').value = coffeeQty;
    const accompanimentInputs = [...builder.querySelectorAll('.accompaniment input[type="number"]')];
    accompanimentInputs.forEach(input => { input.value = Math.max(0, Math.min(20, Number(input.value) || 0)); });
    const selectedAccompaniments = accompanimentInputs.filter(input => Number(input.value) > 0);
    const accompSubtotal = selectedAccompaniments.reduce((sum, input) => sum + Number(input.value) * Number(input.dataset.price), 0);
    const basePrice = Number(style.dataset.price);
    const milkExtra = Number(milk.dataset.extra || 0);
    const flavorExtra = Number(flavor.dataset.extra || 0);
    const extrasPerCoffee = milkExtra + flavorExtra;
    const coffeeSubtotal = basePrice * coffeeQty;
    const extrasSubtotal = (extrasPerCoffee * coffeeQty) + accompSubtotal;
    const total = coffeeSubtotal + accompSubtotal;

    summary.milk.textContent = labels.leche[milk.value];
    summary.strength.textContent = labels.intensidad[strength.value];
    summary.style.textContent = labels.estilo[style.value];
    summary.flavor.textContent = labels.sabor[flavor.value];
    summary.accompaniments.textContent = selectedAccompaniments.length
      ? selectedAccompaniments.map(input => `${input.value} × ${input.dataset.item}`).join(', ')
      : 'ninguno';
    document.querySelector('#preview-title').textContent = `Tu ${styleNames[style.value]} MAX`;
    document.querySelector('#coffee-subtotal').textContent = money(coffeeSubtotal);
    document.querySelector('#extras-subtotal').textContent = money(extrasSubtotal);
    document.querySelector('#order-total').textContent = money(total);

    glass.dataset.milk = milk.value;
    glass.dataset.strength = strength.value;
    glass.dataset.style = style.value;
    glass.dataset.flavor = flavor.value;
    glass.classList.remove('is-pouring');
    void glass.offsetWidth;
    glass.classList.add('is-pouring');
    const scene = document.querySelector('#glass-scene');
    scene.classList.toggle('has-accompaniments', selectedAccompaniments.length > 0);
    scene.style.setProperty('--ingredient-count', selectedAccompaniments.length);
    const sceneItems = document.querySelector('#scene-accompaniments');
    sceneItems.replaceChildren();
    selectedAccompaniments.forEach(input => {
      const photo = input.closest('.accompaniment').querySelector('img');
      const itemImage = document.createElement('img');
      itemImage.src = photo.src;
      itemImage.alt = `${input.value} ${input.dataset.item}`;
      itemImage.className = 'scene-accompaniments__item';
      sceneItems.append(itemImage);
    });
    return { milk, strength, style, flavor, coffeeQty, selectedAccompaniments, total };
  }

  builder.addEventListener('change', update);
  builder.addEventListener('input', event => {
    if (event.target.matches('input[type="number"]')) update();
  });
  update();

  const orderDialog = document.querySelector('#order-dialog');
  const successDialog = document.querySelector('#success-dialog');
  document.querySelector('#order-button').addEventListener('click', () => {
    update();
    orderDialog.showModal();
  });
  document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => orderDialog.close()));
  orderDialog.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
    const order = update();
    const mode = button.dataset.mode;
    orderDialog.close();
    document.querySelector('#success-detail').textContent = `${mode}. ${order.coffeeQty} café(s) y ${order.selectedAccompaniments.reduce((n, item) => n + Number(item.value), 0)} acompañamiento(s).`;
    document.querySelector('#success-total').textContent = `Total estimado: ${money(order.total)}`;
    successDialog.showModal();
  }));
  document.querySelector('[data-close-success]').addEventListener('click', () => successDialog.close());
  [orderDialog, successDialog].forEach(dialog => dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  }));
}
