// Separador do CSV: ";" quando aparece mais que "," (formato brasileiro com vírgula decimal), senão ","
const detectarSeparador = (texto: string): string => {
  const pontoEVirgula = texto.split(';').length - 1;
  const virgula = texto.split(',').length - 1;
  return pontoEVirgula > virgula ? ';' : ',';
};

// Separa uma linha em campos, respeitando campos entre aspas (aspas duplas dentro do campo viram uma aspa)
const separarCampos = (linha: string, separador: string): string[] => {
  const campos: string[] = [];
  let atual = '';
  let entreAspas = false;
  for (let i = 0; i < linha.length; i++) {
    const caractere = linha[i];
    if (caractere === '"') {
      if (entreAspas && linha[i + 1] === '"') {
        atual += '"';
        i++;
      } else {
        entreAspas = !entreAspas;
      }
    } else if (caractere === separador && !entreAspas) {
      campos.push(atual);
      atual = '';
    } else {
      atual += caractere;
    }
  }
  campos.push(atual);
  return campos;
};

// Lê o texto de um CSV em linhas de campos. Campos com quebra de linha dentro não são suportados.
const lerCsv = (texto: string): string[][] => {
  const separador = detectarSeparador(texto);
  return texto
    .split(/\r?\n/)
    .filter((linha) => linha.trim() !== '')
    .map((linha) => separarCampos(linha, separador));
};

export { lerCsv };
