// Licensed to Cloudera, Inc. under one
// or more contributor license agreements.  See the NOTICE file
// distributed with this work for additional information
// regarding copyright ownership.  Cloudera, Inc. licenses this file
// to you under the Apache License, Version 2.0 (the
// "License"); you may not use this file except in compliance
// with the License.  You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { UdfDetails } from 'sql/reference/types';
import sqlReferenceRepository from './sqlReferenceRepository';

describe('sqlReferenceRepository.ts', () => {
  describe('oracle', () => {
    it('should return the Oracle reserved keywords', async () => {
      const keywords = await sqlReferenceRepository.getReservedKeywords('oracle');

      expect(keywords).toBeInstanceOf(Set);
      [
        'SELECT',
        'CONNECT',
        'VARCHAR2',
        'ROWNUM',
        'SYSDATE',
        'LEVEL',
        'PRIOR',
        'MINUS',
        'START',
        'SYNONYM'
      ].forEach(keyword => {
        expect(keywords.has(keyword)).toBe(true);
      });
      keywords.forEach(keyword => {
        expect(keyword).toEqual(keyword.toUpperCase());
      });
    });

    it('should return the Oracle UDF categories', async () => {
      const categories = await sqlReferenceRepository.getUdfCategories('oracle');

      expect(categories.length).toBeGreaterThan(0);

      const functions: { [attr: string]: UdfDetails } = {};
      categories.forEach(category => {
        expect(typeof category.name).toBe('string');
        expect(category.name.length).toBeGreaterThan(0);
        Object.entries(category.functions).forEach(([key, udf]) => {
          expect(functions[key]).toBeUndefined();
          functions[key] = udf;
        });
      });

      [
        'nvl',
        'nvl2',
        'decode',
        'to_char',
        'to_date',
        'to_number',
        'trunc',
        'round',
        'substr',
        'instr',
        'length',
        'listagg',
        'row_number',
        'rank',
        'dense_rank',
        'lag',
        'lead',
        'upper',
        'lower',
        'trim',
        'lpad',
        'rpad',
        'replace',
        'concat',
        'abs',
        'ceil',
        'floor',
        'mod',
        'power',
        'sqrt',
        'add_months',
        'months_between',
        'last_day',
        'next_day',
        'extract',
        'sysdate',
        'current_date',
        'count',
        'sum',
        'avg',
        'min',
        'max',
        'first_value',
        'last_value',
        'ntile',
        'ratio_to_report',
        'greatest',
        'least',
        'coalesce',
        'nullif',
        'cast'
      ].forEach(functionName => {
        expect(functions[functionName]).toBeDefined();
      });

      Object.entries(functions).forEach(([key, udf]) => {
        expect(udf.name).toBe(key);
        expect(udf.name).toBe(key.toLowerCase());
        expect(typeof udf.signature).toBe('string');
        expect(udf.signature.length).toBeGreaterThan(0);
        expect(typeof udf.description).toBe('string');
        expect((udf.description || '').length).toBeGreaterThan(0);
        expect(Array.isArray(udf.returnTypes)).toBe(true);
        expect(udf.returnTypes.length).toBeGreaterThan(0);
        expect(typeof udf.draggable).toBe('string');
        expect(Array.isArray(udf.arguments)).toBe(true);
        udf.arguments.forEach(alternatives => {
          expect(Array.isArray(alternatives)).toBe(true);
          expect(alternatives.length).toBeGreaterThan(0);
          alternatives.forEach(argument => {
            expect(typeof argument.type).toBe('string');
            expect(argument.type.length).toBeGreaterThan(0);
          });
        });
      });
    });

    it('should report that Oracle has UDF categories', () => {
      expect(sqlReferenceRepository.hasUdfCategories('oracle')).toBe(true);
    });
  });

  describe('fallback', () => {
    it('should keep the generic dialect behavior', async () => {
      expect(sqlReferenceRepository.hasUdfCategories('generic')).toBe(true);

      const genericKeywords = await sqlReferenceRepository.getReservedKeywords('generic');
      expect(genericKeywords.has('SELECT')).toBe(true);

      const genericCategories = await sqlReferenceRepository.getUdfCategories('generic');
      expect(genericCategories.length).toBeGreaterThan(0);
    });

    it('should fall back to generic for unknown dialects', async () => {
      expect(sqlReferenceRepository.hasUdfCategories('unknown-dialect')).toBe(false);

      const genericKeywords = await sqlReferenceRepository.getReservedKeywords('generic');
      const fallbackKeywords = await sqlReferenceRepository.getReservedKeywords('unknown-dialect');
      expect(Array.from(fallbackKeywords)).toEqual(Array.from(genericKeywords));

      const genericCategories = await sqlReferenceRepository.getUdfCategories('generic');
      const fallbackCategories = await sqlReferenceRepository.getUdfCategories('unknown-dialect');
      expect(fallbackCategories).toEqual(genericCategories);
    });
  });
});
