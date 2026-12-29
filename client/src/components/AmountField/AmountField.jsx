import { formatNumber, parseAmount } from '../../utils/money.js';
import TextField from '../TextField/TextField.jsx';

// Posición del cursor que deja "digitsAfter" dígitos a su derecha
function getCaretPosition(text, digitsAfter) {
  let position = text.length;
  let remaining = digitsAfter;

  while (remaining > 0 && position > 0) {
    position -= 1;
    if (/\d/.test(text[position])) remaining -= 1;
  }

  // Si queda justo después de un punto, lo pasa antes para poder borrar el dígito
  return text[position - 1] === '.' ? position - 1 : position;
}

// Pone los puntos de miles mientras se escribe, sin mover el cursor de lugar
function handleInput(event) {
  const input = event.currentTarget;
  const digitsAfter = input.value.slice(input.selectionStart).replace(/\D/g, '').length;
  const hasDigits = /\d/.test(input.value);

  input.value = hasDigits ? formatNumber(parseAmount(input.value)) : '';

  const caret = getCaretPosition(input.value, digitsAfter);
  input.setSelectionRange(caret, caret);
}

// Campo de dinero en pesos. Entrega texto con puntos: usa parseAmount para el número
function AmountField(props) {
  return (
    <TextField
      {...props}
      inputMode="numeric" // muestra el teclado de números en el celular
      autoComplete="off"
      placeholder="0"
      maxLength={17}
      onInput={handleInput}
    />
  );
}

export default AmountField;
