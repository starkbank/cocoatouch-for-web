import "UIKit"
import { stackCanHandle } from "./navigationHistory.mjs"
import "./uicomponents/index.js"
import "./uipages/index.js"
import { HomeViewController } from "./uipages/home/homeViewController.js"
import { ButtonsViewController } from "./uipages/buttons/buttonsViewController.js"
import { LabelsViewController } from "./uipages/labels/labelsViewController.js"
import { TextFieldsViewController } from "./uipages/textFields/textFieldsViewController.js"
import { CustomViewsViewController } from "./uipages/customViews/customViewsViewController.js"
import { TableViewViewController } from "./uipages/tableView/tableViewViewController.js"
import { LinksViewController } from "./uipages/links/linksViewController.js"
import { TraitsViewController } from "./uipages/traits/traitsViewController.js"
import { NavigationViewController } from "./uipages/navigation/navigationViewController.js"
import { PdfViewController } from "./uipages/pdf/pdfViewController.js"
import { ControlsViewController } from "./uipages/controls/controlsViewController.js"
import { FilesViewController } from "./uipages/files/filesViewController.js"
import { CoreAnimationViewController } from "./uipages/coreAnimation/coreAnimationViewController.js"


const routes = {
    "/": HomeViewController,
    "/buttons": ButtonsViewController,
    "/labels": LabelsViewController,
    "/text-fields": TextFieldsViewController,
    "/custom-views": CustomViewsViewController,
    "/table-view": TableViewViewController,
    "/links": LinksViewController,
    "/traits": TraitsViewController,
    "/navigation": NavigationViewController,
    "/navigation/detail": NavigationViewController,
    "/pdf": PdfViewController,
    "/controls": ControlsViewController,
    "/files": FilesViewController,
    "/core-animation": CoreAnimationViewController,
}

// The page hosts one root controller at a time. Presenting the next one
// dismisses the current one first, releasing everything it observed.
var current = null

export function present() {
    var Controller = routes[window.location.pathname] || HomeViewController
    current = new Controller()
    current.present(current)
}

window.addEventListener("popstate", function(event) {
    if (current instanceof UINavigationController &&
        routes[window.location.pathname] === current.constructor &&
        stackCanHandle(current, event.state)) { return }
    present()
})
