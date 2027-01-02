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

import * as ko from 'knockout';

import NotebookViewModel from './NotebookViewModel';
import { ASSIST_SOURCE_SELECTED_EVENT } from 'ko/components/assist/events';
import huePubSub from 'utils/huePubSub';
import changeURL from 'utils/url/changeURL';
import changeURLParameter from 'utils/url/changeURLParameter';

describe('NotebookViewModel.js', () => {
  it('should load the document if opened with an ID in the "editor" url parameter', async () => {
    changeURLParameter('editor', '123');
    const vm = new NotebookViewModel({});
    const spy = jest.spyOn(vm, 'openNotebook').mockImplementation(() => Promise.resolve());

    vm.init();

    expect(spy).toHaveBeenCalledWith('123');
  });

  it('should load the document if opened with an "editorId" option', async () => {
    const vm = new NotebookViewModel({ editorId: '234' });
    const spy = jest.spyOn(vm, 'openNotebook').mockImplementation(() => Promise.resolve());

    vm.init();

    expect(spy).toHaveBeenCalledWith('234');
  });

  it('should switch editor type and URL when an assist source is selected', () => {
    changeURL('/hue/editor/?type=hive');
    const vm = new NotebookViewModel({
      huePubSubId: 'test-assist-source',
      editor_type: 'hive',
      mode: 'editor',
      languages: [
        { type: 'hive', name: 'Hive', interface: 'hiveserver2' },
        { type: 'oracle', name: 'Oracle', interface: 'sqlalchemy' }
      ],
      snippetViewSettings: { default: { sqlDialect: true }, hive: {}, oracle: {} }
    });
    const snippet = { type: ko.observable('hive') };
    const notebook = {
      type: ko.observable('query-hive'),
      selectedSnippet: ko.observable('hive'),
      snippets: () => [snippet],
      fetchHistory: jest.fn(),
      isPresentationMode: () => false,
      isHidingCode: () => false,
      canWrite: () => true,
      isSaved: () => false,
      isHistory: () => false,
      parentSavedQueryUuid: () => null
    };
    vm.selectedNotebook(notebook);

    huePubSub.publish(ASSIST_SOURCE_SELECTED_EVENT, 'oracle');

    expect(vm.editorType()).toBe('oracle');
    expect(notebook.type()).toBe('query-oracle');
    expect(notebook.selectedSnippet()).toBe('oracle');
    expect(snippet.type()).toBe('oracle');
    expect(window.location.search).toBe('?type=oracle');
  });
});
