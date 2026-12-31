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

import type { Connector } from 'config/types';
import type { SqlReferenceProvider } from './reference/types';
import oracleAutocompleteParser from 'parse/sql/oracle/oracleAutocompleteParser';
import sqlUtils from './sqlUtils';

describe('sqlUtils.ts', () => {
  describe('backTickIfNeeded', () => {
    const trinoConnector = { dialect: 'trino', dialect_properties: {} } as unknown as Connector;
    const sqlReferenceProvider = {
      getReservedKeywords: jest.fn().mockResolvedValue(new Set(['SELECT', 'TABLE']))
    } as unknown as SqlReferenceProvider;

    const quote = (identifier: string, forceAppendBacktick?: boolean) =>
      sqlUtils.backTickIfNeeded(
        trinoConnector,
        identifier,
        sqlReferenceProvider,
        forceAppendBacktick
      );

    it('should use double quotes for Trino when no identifier quote is configured', async () => {
      expect(await quote('my-table')).toEqual('"my-table"');
    });

    it('should quote each part of a catalog.schema identifier', async () => {
      expect(await quote('hive.default')).toEqual('"hive"."default"');
    });

    it('should not quote an identifier that is already quoted', async () => {
      expect(await quote('"hive"')).toEqual('"hive"');
      expect(await quote('"hive"."default"')).toEqual('"hive"."default"');
    });

    it('should quote reserved keywords and identifiers that start with a digit', async () => {
      expect(await quote('table')).toEqual('"table"');
      expect(await quote('1table')).toEqual('"1table"');
    });

    it('should not quote a plain identifier', async () => {
      expect(await quote('orders')).toEqual('orders');
    });

    it('should only append the closing quote when forced', async () => {
      expect(await quote('hive', true)).toEqual('hive"');
    });
  });

  describe('backTickIfNeeded with Oracle', () => {
    const oracleConnector = {
      dialect: 'oracle',
      dialect_properties: { sql_identifier_quote: '"' }
    } as unknown as Connector;
    const sqlReferenceProvider = {
      getReservedKeywords: jest.fn().mockResolvedValue(new Set(['SELECT', 'TABLE']))
    } as unknown as SqlReferenceProvider;

    const quote = (identifier: string, forceAppendBacktick?: boolean) =>
      sqlUtils.backTickIfNeeded(
        oracleConnector,
        identifier,
        sqlReferenceProvider,
        forceAppendBacktick
      );

    it('should use double quotes for Oracle', async () => {
      expect(await quote('my-table')).toEqual('"my-table"');
      expect(await quote('my col')).toEqual('"my col"');
    });

    it('should quote each part of a schema.table identifier', async () => {
      expect(await quote('hr.employees')).toEqual('"hr"."employees"');
      expect(await quote('hr.my table')).toEqual('"hr"."my table"');
    });

    it('should not quote an identifier that is already double quoted', async () => {
      expect(await quote('"hive"')).toEqual('"hive"');
      expect(await quote('"hive"."default"')).toEqual('"hive"."default"');
    });

    it('should quote reserved keywords and identifiers that start with a digit', async () => {
      expect(await quote('table')).toEqual('"table"');
      expect(await quote('1table')).toEqual('"1table"');
    });

    it('should not quote a plain identifier', async () => {
      expect(await quote('orders')).toEqual('orders');
    });

    it('should only append the closing double quote when forced', async () => {
      expect(await quote('hive', true)).toEqual('hive"');
    });

    it('should default to double quotes for Oracle without dialect properties', async () => {
      const connector = { dialect: 'oracle' } as unknown as Connector;
      expect(await sqlUtils.backTickIfNeeded(connector, 'my col', sqlReferenceProvider)).toEqual(
        '"my col"'
      );
    });
  });

  describe('identifyPartials with double-quoted identifiers', () => {
    it('should identify a partial double-quoted identifier', () => {
      expect(oracleAutocompleteParser.identifyPartials('SELECT * FROM "par', '')).toEqual({
        backtickAfter: false,
        backtickBefore: true,
        left: 3,
        right: 0
      });
    });

    it('should include a closing double quote after the cursor', () => {
      expect(oracleAutocompleteParser.identifyPartials('SELECT * FROM "par', 'sed_table"')).toEqual(
        {
          backtickAfter: true,
          backtickBefore: true,
          left: 3,
          right: 9
        }
      );
    });

    it('should not treat a lone double quote as a partial identifier', () => {
      expect(oracleAutocompleteParser.identifyPartials('SELECT * FROM "', '')).toEqual({
        backtickAfter: false,
        backtickBefore: false,
        left: 0,
        right: 0
      });
    });

    it('should append the closing quote after a space inside a quoted identifier', () => {
      expect(oracleAutocompleteParser.identifyPartials('SELECT * FROM "My ', '')).toEqual({
        backtickAfter: false,
        backtickBefore: true,
        left: 0,
        right: 0
      });
    });
  });
});
