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
import { STATUS_CODES } from './statusCodes'
import type { StatusCodeInfo } from './types'

export class StatusCodeTreeItem extends vscode.TreeItem {
  constructor(readonly status: StatusCodeInfo) {
    super(status.title, vscode.TreeItemCollapsibleState.None)

    this.command = {
      command: 'httpStatus.openDocs',
      title: 'Open HTTP Status Documentation',
      arguments: [status]
    }
    this.contextValue = 'httpStatusCode'
    this.tooltip = new vscode.MarkdownString(
      `**${status.title}**\n\n${status.description}`
    )
  }
}

export class StatusCodeTreeProvider
  implements vscode.TreeDataProvider<StatusCodeTreeItem>
{
  private readonly items = STATUS_CODES.slice()
    .sort((a, b) => a.code - b.code)
    .map((status) => new StatusCodeTreeItem(status))

  getTreeItem(element: StatusCodeTreeItem): vscode.TreeItem {
    return element
  }

  getChildren(element?: StatusCodeTreeItem): StatusCodeTreeItem[] {
    return element ? [] : this.items
  }
}
