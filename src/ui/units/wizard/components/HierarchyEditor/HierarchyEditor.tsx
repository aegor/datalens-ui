import React from 'react';

import {ItemSelector} from '@gravity-ui/components';
import {Dialog as CommonDialog, HelpMark, Icon, TextInput} from '@gravity-ui/uikit';
import block from 'bem-cn-lite';
import {i18n} from 'i18n';
import type {Field} from 'shared';
import {HierarchyEditorQa} from 'shared';
import {getIconForDataType} from 'units/wizard/utils/helpers';

import './HierarchyEditor.scss';

const b = block('hierarchy-editor');

interface Props {
    fields: Field[];
    value: string[];
    hierarchyName: string;
    hierarchyNameError?: string;
    hierarchyHasInvalidFields?: boolean;
    visible: boolean;
    onClose: () => void;
    onApply: () => void;
    onHierarchyNameChange: (value: string) => void;
    onChange: (value: string[]) => void;
}

class HierarchyEditor extends React.Component<Props> {
    render() {
        const {
            value,
            hierarchyName,
            hierarchyNameError,
            hierarchyHasInvalidFields,
            fields,
            onClose,
            onApply,
            visible,
            onHierarchyNameChange,
            onChange,
        } = this.props;
        const saveButtonDisabled = Boolean(
            value.length < 2 || !hierarchyName || hierarchyNameError || hierarchyHasInvalidFields,
        );

        return (
            <CommonDialog size="m" open={visible} onClose={onClose}>
                <div className={b()} data-qa={HierarchyEditorQa.Dialog}>
                    <CommonDialog.Header
                        caption={
                            <span>
                                {i18n('wizard.hierarchy-editor', 'caption')}
                                <HelpMark className={b('help-icon')}>
                                    {i18n('wizard.hierarchy-editor', 'help_tooltip')}
                                </HelpMark>
                            </span>
                        }
                    />

                    <CommonDialog.Body className={b('body')}>
                        <div className={b('hierarchy-name-input-wrapper')}>
                            <TextInput
                                size="s"
                                placeholder={i18n('wizard.hierarchy-editor', 'name-placeholder')}
                                value={hierarchyName}
                                onUpdate={onHierarchyNameChange}
                                error={hierarchyNameError}
                                qa="hierarchy-name-input"
                            />
                        </div>
                        <CommonDialog.Divider className={b('dialog-divider')} />
                        <ItemSelector
                            selectorTitle={i18n('wizard.hierarchy-editor', 'selector_title')}
                            items={fields}
                            value={value}
                            onUpdate={onChange}
                            filterItem={this.filterItem}
                            getItemId={(item: Field) => item.title}
                            renderItemValue={this.renderItemValue}
                            hideSelectAllButton={true}
                        />
                        {value.length < 2 && (
                            <div role="status">
                                {i18n('wizard.hierarchy-editor', 'hint_min-fields')}
                            </div>
                        )}
                        <CommonDialog.Divider className={b('dialog-divider')} />
                    </CommonDialog.Body>
                    <CommonDialog.Footer
                        onClickButtonCancel={onClose}
                        onClickButtonApply={onApply}
                        textButtonApply={i18n('wizard.hierarchy-editor', 'button_save')}
                        textButtonCancel={i18n('wizard.hierarchy-editor', 'button_cancel')}
                        propsButtonApply={{
                            disabled: saveButtonDisabled,
                            qa: HierarchyEditorQa.ApplyButton,
                        }}
                    />
                </div>
            </CommonDialog>
        );
    }

    filterItem(filter: string) {
        return (item: Field) => item.title.toLowerCase().includes(filter.toLowerCase());
    }

    renderItemValue = (item: Field) => {
        return (
            <div
                className={b('item', {
                    error: !item.valid,
                })}
                onClick={() => {
                    const {value, onChange} = this.props;
                    onChange(
                        value.includes(item.title)
                            ? value.filter((title) => title !== item.title)
                            : [...value, item.title],
                    );
                }}
            >
                <Icon
                    className={b('item-icon', {
                        error: !item.valid,
                    })}
                    data={getIconForDataType(item.data_type)}
                    width="16"
                    height="16"
                />
                {item.title}
            </div>
        );
    };
}

export default HierarchyEditor;
