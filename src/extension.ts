//     HTTP Status Helper - VS Code Extension
//     Copyright (C) 2026  esty

//     This program is free software: you can redistribute it and/or modify
//     it under the terms of the GNU General Public License as published by
//     the Free Software Foundation, either version 3 of the License, or
//     (at your option) any later version.

//     This program is distributed in the hope that it will be useful,
//     but WITHOUT ANY WARRANTY; without even the implied warranty of
//     MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
//     GNU General Public License for more details.

//     You should have received a copy of the GNU General Public License
//     along with this program.  If not, see <https://www.gnu.org/licenses/>.

import * as vscode from 'vscode'
import {
  getStatusCodeDocsUrl,
  STATUS_CODES,
  STATUS_CODES_BY_CODE
} from './statusCodes'
import { StatusCodeTreeProvider } from './statusCodeTreeProvider'
import type { StatusCodeInfo } from './types'

const STATUS_CODE_REGEX = /\b([1-5]\d{2})\b/
const CONFIG_SECTION = 'httpStatus'
const HOVER_FILETYPES_SETTING = 'hover.enabledFiletypes'
const ALL_FILETYPES_WILDCARD = '*'

type StatusQuickPickItem = vscode.QuickPickItem & {
  status: StatusCodeInfo
}

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider(
      'httpStatus.codes',
      new StatusCodeTreeProvider()
    )
  )

  context.subscriptions.push(
    vscode.languages.registerHoverProvider('*', {
      provideHover(document, position) {
        if (!isHoverEnabledForDocument(document)) {
          return
        }

        const range = document.getWordRangeAtPosition(
          position,
          STATUS_CODE_REGEX
        )
        if (!range) {
          return
        }

        const rawCode = document.getText(range)
        if (!/^[1-5]\d{2}$/.test(rawCode)) {
          return
        }

        const status = STATUS_CODES_BY_CODE[Number(rawCode)]
        if (!status) {
          return
        }

        const markdown = new vscode.MarkdownString(
          `**${status.title}**\n\n${status.description}\n\n` +
            `[Open documentation](${getStatusCodeDocsUrl(status)})`
        )
        markdown.isTrusted = false

        return new vscode.Hover(markdown, range)
      }
    })
  )

  context.subscriptions.push(
    vscode.commands.registerCommand(
      'httpStatus.insertCode',
      async (argument?: unknown) => {
        const status =
          resolveStatusCode(argument) ??
          (await pickStatus('Insert HTTP Status Code'))
        if (status) {
          await insertCodeIntoEditor(String(status.code))
        }
      }
    ),
    vscode.commands.registerCommand(
      'httpStatus.copyCode',
      async (argument?: unknown) => {
        const status =
          resolveStatusCode(argument) ??
          (await pickStatus('Copy HTTP Status Code'))
        if (status) {
          await vscode.env.clipboard.writeText(String(status.code))
          vscode.window.setStatusBarMessage(
            `Copied HTTP status code ${status.code}`,
            3000
          )
        }
      }
    ),
    vscode.commands.registerCommand(
      'httpStatus.openDocs',
      async (argument?: unknown) => {
        const status =
          resolveStatusCode(argument) ??
          (await pickStatus('Open HTTP Status Documentation'))
        if (status) {
          await vscode.env.openExternal(
            vscode.Uri.parse(getStatusCodeDocsUrl(status))
          )
        }
      }
    ),
    vscode.commands.registerCommand('httpStatus.searchCodes', async () => {
      const status = await pickStatus('Search HTTP Status Codes')
      if (!status) {
        return
      }

      const action = await vscode.window.showQuickPick(
        [
          { label: 'Insert Code', command: 'httpStatus.insertCode' },
          { label: 'Copy Code', command: 'httpStatus.copyCode' },
          { label: 'Open Docs', command: 'httpStatus.openDocs' }
        ],
        { title: status.title, placeHolder: 'Choose an action' }
      )

      if (action) {
        await vscode.commands.executeCommand(action.command, status)
      }
    })
  )
}

async function pickStatus(title: string): Promise<StatusCodeInfo | undefined> {
  const picked = await vscode.window.showQuickPick(
    STATUS_CODES.map<StatusQuickPickItem>((status) => ({
      label: status.title,
      description: [status.category, ...(status.aliases ?? [])].join(' · '),
      detail: status.description,
      status
    })),
    {
      title,
      placeHolder: 'Search by code, name, or keyword',
      matchOnDescription: true,
      matchOnDetail: true
    }
  )

  return picked?.status
}

async function insertCodeIntoEditor(value: string): Promise<void> {
  const editor = vscode.window.activeTextEditor
  if (!editor) {
    vscode.window.showErrorMessage(
      'Cannot insert status code because no editor is active.'
    )
    return
  }

  const success = await editor.edit((editBuilder) => {
    for (const selection of editor.selections) {
      if (selection.isEmpty) {
        editBuilder.insert(selection.start, value)
      } else {
        editBuilder.replace(selection, value)
      }
    }
  })

  if (!success) {
    vscode.window.showErrorMessage('Failed to insert status code.')
  }
}

export function deactivate(): void {}

function isHoverEnabledForDocument(document: vscode.TextDocument): boolean {
  const configuredFiletypes = getConfiguredHoverFiletypes()

  if (configuredFiletypes.has(ALL_FILETYPES_WILDCARD)) {
    return true
  }

  const languageId = document.languageId.toLowerCase()
  if (configuredFiletypes.has(languageId)) {
    return true
  }

  const extension = getFileExtension(document.fileName)
  if (!extension) {
    return false
  }

  return (
    configuredFiletypes.has(extension) ||
    configuredFiletypes.has(`.${extension}`)
  )
}

function getConfiguredHoverFiletypes(): Set<string> {
  const configured = vscode.workspace
    .getConfiguration(CONFIG_SECTION)
    .get<unknown>(HOVER_FILETYPES_SETTING)

  if (!Array.isArray(configured)) {
    return new Set([ALL_FILETYPES_WILDCARD])
  }

  const normalized = configured
    .filter((value): value is string => typeof value === 'string')
    .map((value) => value.trim().toLowerCase())
    .filter((value) => value.length > 0)

  if (normalized.length === 0) {
    return new Set([ALL_FILETYPES_WILDCARD])
  }

  return new Set(normalized)
}

function getFileExtension(fileName: string): string {
  const normalized = fileName.toLowerCase()
  const lastDotIndex = normalized.lastIndexOf('.')

  if (lastDotIndex < 0 || lastDotIndex === normalized.length - 1) {
    return ''
  }

  return normalized.slice(lastDotIndex + 1)
}

function isStatusCodeInfo(value: unknown): value is StatusCodeInfo {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<StatusCodeInfo>
  return (
    typeof candidate.code === 'number' &&
    STATUS_CODES_BY_CODE[candidate.code] !== undefined
  )
}

function resolveStatusCode(value: unknown): StatusCodeInfo | undefined {
  if (isStatusCodeInfo(value)) {
    return STATUS_CODES_BY_CODE[value.code]
  }

  if (!value || typeof value !== 'object' || !('status' in value)) {
    return undefined
  }

  return resolveStatusCode(value.status)
}
