import { createElement, Fragment } from 'react';
import { describe, expect, it } from 'vitest';
import { passosDaExplicacao } from './passosDaExplicacao';

describe('passosDaExplicacao', () => {
  it('cada item de primeiro nível vira um passo', () => {
    expect(passosDaExplicacao([createElement('p', { key: 'a' }, 'um'), createElement('p', { key: 'b' }, 'dois')])).toHaveLength(2);
  });

  it('desfaz fragmentos para que o conteúdo deles conte como passos próprios', () => {
    const conteudo = createElement(Fragment, null, createElement('p', { key: 'a' }, 'um'), createElement('p', { key: 'b' }, 'dois'));
    expect(passosDaExplicacao([conteudo, createElement('p', { key: 'c' }, 'três')])).toHaveLength(3);
  });

  it('um único conteúdo continua sendo um passo', () => {
    expect(passosDaExplicacao(createElement('p', null, 'texto'))).toHaveLength(1);
  });
});
