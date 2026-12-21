import { UIView } from "./uiview.js"
import { UITableViewCellEditingStyle } from "./uitableviewcelleditingstyle.js"
import { Bind } from "../utils/bind.js"
import { ownElement, ownerOf } from "../utils/elementowner.js"


// A cell subclass keeps its row html in the .xib of the same name and binds
// its @IBOutlets to the row the table view dequeues it for.
export class UITableViewCell extends UIView {

    static get EditingStyle() {
        return UITableViewCellEditingStyle
    }

    constructor(selector, indexPath) {
        if (typeof selector === "object" && selector !== null) {
            indexPath = selector.indexPath
            selector = selector.identifier
        }
        super(selector)
        this.reuseIdentifier = null
        this._indexPath = indexPath
    }

    // Sent when the table view hands the cell out again for a row.
    prepareForReuse() {

    }

    // UIKit's content view is the one area a cell's content goes in. A row here
    // is a <tr>, which holds nothing but its cells, so the content view is the
    // row's cell when it has one; a row of several columns has no one area,
    // and saying so beats handing back the first column.
    get contentView() {
        if (this._contentView) { return this._contentView }
        var $cells = this.$el.children("td, th")
        if ($cells.length !== 1) {
            throw new TypeError(`UITableViewCell.contentView: ${this.constructor.name}'s row has ${$cells.length} cells. The content view is the row's one <td>; a row of several columns has none, so add subviews to an outlet of the column they belong in.`)
        }
        var view = ownerOf($cells[0])
        if (!view) {
            view = Bind.construct(UIView, `${this.selector} > td`, $cells)
            view._$el = $cells
            ownElement($cells, view)
            this._link(view)
        }
        this._contentView = view
        return view
    }

    get isSelected() {
        return this.$el.hasClass("selected")
    }
}
