import { page } from "./dom.js"
import test from "node:test"
import assert from "node:assert/strict"
import { IBOutlet, UIView, UITableView, UITableViewCell, IndexPath } from "../src/index.js"


class OneColumnCell extends UITableViewCell {}
OneColumnCell.nib = "<tr><td class=\"content\"><span id=\"title\"></span></td></tr>"

class TwoColumnCell extends UITableViewCell {}
TwoColumnCell.nib = "<tr><td>a</td><td>b</td></tr>"

class OutletCell extends UITableViewCell {}
OutletCell.nib = "<tr><td class=\"content\"></td></tr>"
IBOutlet(".content", UIView)(OutletCell.prototype, "columnView", {})

function cellOf(cellClass) {
    page("<table id=\"table\"><tbody></tbody></table>")
    var view = new UITableView("#table")
    view.register(cellClass, {forCellReuseIdentifier: "cell"})
    var cells = []
    view.dataSource = {
        tableViewNumberOfRowsInSection: () => 1,
        tableViewCellForRowAtIndexPath(tableView, indexPath) {
            var cell = tableView.dequeueReusableCell({withIdentifier: "cell", for: indexPath})
            cells[indexPath.row] = cell
            return cell
        },
    }
    return cells[0]
}

test("contentView is a view over the row's one cell, the same on every read, and a subview added to it lands there", function() {
    var cell = cellOf(OneColumnCell)
    var contentView = cell.contentView
    assert.ok(contentView instanceof UIView)
    assert.equal(cell.contentView, contentView)
    assert.equal(contentView.$el[0], cell.$el[0].querySelector("td.content"))
    assert.ok(cell.subviews.indexOf(contentView) !== -1)
    contentView.addSubview(UIView.loadFromNib("<div class=\"dots\"></div>"))
    assert.ok(cell.$el[0].querySelector("td.content > .dots"))
})

test("contentView is the outlet that already owns the row's cell", function() {
    var cell = cellOf(OutletCell)
    assert.equal(cell.contentView, cell.columnView)
})

test("contentView of a row of several columns throws, naming the class and the count", function() {
    var cell = cellOf(TwoColumnCell)
    assert.throws(function() { return cell.contentView }, /UITableViewCell\.contentView: TwoColumnCell's row has 2 cells/)
})
