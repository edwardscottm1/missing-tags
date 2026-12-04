"use strict";

function main() {
    // On page load, set the layout
    window.addEventListener("load", setLayoutOnLoad);

    // Generate the tags
    generateTags(tagsToReview, document.querySelector("#pending-section"), "pending");
    generateTags(tagsValidated, document.querySelector("#tagged-section"), "tagged");
    generateTags(tagsUntagged, document.querySelector("#not-tagged-section"), "not-tagged");
    generateTags(tagsRedirected, document.querySelector("#redirected-section"), "redirected");
    generateTags(tagsBad, document.querySelector("#not-allowed-section"), "not-allowed");

    makeTagsSelectable();
    selectAllEvent(document.querySelectorAll(".top-bar-actions input[type=\"checkbox\"]"));

    document.querySelectorAll(".top-bar-actions span:nth-child(4)").forEach(element => element.addEventListener("click", (evnt) => { sortTagsByDate(evnt.target.dataset.section); }));
    document.querySelectorAll(".top-bar-actions span:nth-child(3)").forEach(element => element.addEventListener("click", (evnt) => { sortTagsByResults(evnt.target.dataset.section); }));
    document.querySelectorAll(".top-bar-actions span:nth-child(2)").forEach(element => element.addEventListener("click", (evnt) => { sortTagsByRequest(evnt.target.dataset.section) }));
    document.querySelectorAll(".top-bar-actions span:nth-child(1)").forEach(element => element.addEventListener("click", (evnt) => { sortTagsAlphabetically(evnt.target.dataset.section) }));

    individualActionFunctionality();
    bulkActionFunctionality();
    addRedirectDialogBoxActions();
    addDeleteDialogBoxActions();

    // Add functionality for the save button
    const saveButton = document.querySelector("#save");
    saveButton.addEventListener("click", (evnt) => {
        alert("Real implementation will cause reload. This is here for fun :)");
    });

    // Make one theme button selected on click
    document.querySelectorAll(".theme-buttons").forEach((button) => {
        button.addEventListener("click", (evnt) => {
            if (localStorage.getItem("layout") !== evnt.target.value) {
                // Save to local storage which option user selects
                localStorage.setItem("layout", evnt.target.value);
                // Give background to show its selected
                evnt.target.style.backgroundColor = "#99cdf3";
                // Make other button have no background color
                const otherButton = evnt.target.previousElementSibling ?? evnt.target.nextElementSibling;
                otherButton.style.backgroundColor = "";
                // Then set layout
                setLayout();
            }
        });
    });
}

// Function used to set the layout at page load
function setLayoutOnLoad() {
    // If theme not set in local storage, default to multi view
    if (localStorage.getItem("layout") == null) {
        localStorage.setItem('layout', 'multi-view');
        localStorage.getItem('layout');
    }
    // If tab view, change colors of theme buttons
    if (localStorage.getItem("layout") == "tab-view") {
        document.querySelectorAll(".theme-buttons").forEach(((button) => {
            if (button.value == "tab-view")
                button.style.backgroundColor = "#99cdf3";
            else {
                button.style.backgroundColor = "";
            }
        }))
    }
    // Set layout
    setLayout();
}
// Function used to create the tab selectors, used in tab-view layout
function createTabSelectors() {
    // Create div
    const selectors = document.createElement("div");
    selectors.id = "tab-selectors";
    // Object/hash of tags with corresponding IDs
    const tabs = [
        { id: "pending-tab", label: "Pending", checked: true },
        { id: "tagged-tab", label: "Tagged" },
        { id: "not-tagged-tab", label: "Not Tagged" },
        { id: "not-allowed-tab", label: "Not Allowed" },
        { id: "redirected-tab", label: "Redirected" }
    ];

    // Create button, and label for each tag
    tabs.forEach(({ id, label, checked }) => {
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "tabs";
        input.id = id;
        input.checked = Boolean(checked);

        const tabLabel = document.createElement("label");
        tabLabel.classList.add("tab-labels");
        tabLabel.htmlFor = id;
        tabLabel.textContent = label;

        selectors.append(input, tabLabel);
    });
    // Prepend to main
    document.querySelector("main").prepend(selectors);
}

//Function used to remove the tab selectors
function removeTabSelectors() {
    const tabSelectors = document.querySelector("#tab-selectors");
    if (!tabSelectors)
        return;
    tabSelectors.remove();
}

// Function used to generate tags on page load
// Tags array of objects, which section the tags belong to (DOM object), and section name (class/str)
function generateTags(tags, tagSection, name) {
    tags.forEach(tag => {
        // Create div holding the tag
        const containerDiv = document.createElement('div');
        // Create check box for selection
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        // Create p tag for 
        const tagPElement = document.createElement("p");
        tagPElement.classList.add("tag");
        tagPElement.innerHTML = tag.tag;
        tagPElement.setAttribute("title", tag.tag);
        // Create element to hold tag request and results info
        const requestResultsElement = document.createElement("p");
        requestResultsElement.classList.add("request-results");
        requestResultsElement.setAttribute("title", "# of Request / # of Results");
        requestResultsElement.innerHTML = `<span>${tag.count}</span>`;
        // Split tag data into to so they can be placed into separate data-attributes
        let requestsResultsString = String(tag.count);
        requestsResultsString = requestsResultsString.split("/");
        containerDiv.dataset.resultsCount = requestsResultsString[1];
        containerDiv.dataset.requestCount = requestsResultsString[0];

        // Element to hold actions user can perform on tag (organize them or delete)
        const actionsElement = document.createElement("p");
        actionsElement.classList.add("actions");

        // Element to hold tags date of discovery
        const dateElement = document.createElement("p");
        dateElement.innerHTML = tag.discoveryDate;
        dateElement.setAttribute("title", "Date Discovered");
        dateElement.classList.add("date");

        // Convert date of discovery to int to be comparable
        const [month, day, year] = tag.discoveryDate.split("/").map(Number);
        containerDiv.dataset.discoveryDate = new Date(2000 + year, month - 1, day).getTime();
        // Based on where the tag goes, it gets certain actions to it
        switch (name) {
            case "redirected":
            case "pending":
                actionsElement.innerHTML = `<span class="link"><a href="${tag.link}" target="_blank">Link</a></span> <span class="action-separator">|</span> <span class="main-action tagged-tags-action" data-destination="tagged-tags">Tagged</span> <span class="action-separator">|</span> <span class="main-action not-tagged-tags-action" data-destination="not-tagged-tags">Not Tagged</span> <span class="action-separator">|</span> <span class="main-action not-allowed-tags-action" data-destination="not-allowed-tags">Not Allowed</span> <span class="action-separator">|</span> <span class="redirected-tags-action" data-destination="redirected-tags">Redirect</span> <span class="action-separator">|</span> <span class="delete-action" data-destination="delete">Delete</span>`;
                break;
            case "tagged":
                actionsElement.innerHTML = `<span class="link"><a href="${tag.link}" target="_blank">Link</a></span> <span class="action-separator">|</span> <span class="main-action tagged-tags-action" data-destination="tagged-tags" style="display:none;">Tagged</span> <span class="action-separator" style="display:none;">|</span> <span class="main-action not-tagged-tags-action" data-destination="not-tagged-tags">Not Tagged</span> <span class="action-separator">|</span> <span class="main-action not-allowed-tags-action" data-destination="not-allowed-tags">Not Allowed</span> <span class="action-separator">|</span> <span class="redirected-tags-action" data-destination="redirected-tags">Redirect</span> <span class="action-separator">|</span> <span class="delete-action" data-destination="delete">Delete</span>`;
                break;
            case "not-tagged":
                actionsElement.innerHTML = `<span class="link"><a href="${tag.link}" target="_blank">Link</a></span> <span class="action-separator">|</span> <span class="main-action tagged-tags-action" data-destination="tagged-tags">Tagged</span> <span class="action-separator">|</span> <span class="main-action not-tagged-tags-action" data-destination="not-tagged-tags" style="display:none;">Not Tagged</span> <span style="display:none;" class="action-separator">|</span> <span class="main-action not-allowed-tags-action" data-destination="not-allowed-tags">Not Allowed</span> <span class="action-separator">|</span> <span class="redirected-tags-action" data-destination="redirected-tags">Redirect</span> <span class="action-separator">|</span> <span class="delete-action" data-destination="delete">Delete</span>`;
                break;
            case "not-allowed":
                actionsElement.innerHTML = `<span class="link"><a href="${tag.link}" target="_blank">Link</a></span> <span class="action-separator">|</span> <span class="main-action tagged-tags-action" data-destination="tagged-tags">Tagged</span> <span class="action-separator">|</span> <span class="main-action not-tagged-tags-action" data-destination="not-tagged-tags">Not Tagged</span> <span class="action-separator">|</span> <span class="main-action not-allowed-tags-action" data-destination="not-allowed-tags" style="display:none;">Not Allowed</span> <span class="action-separator" style="display:none;">|</span> <span class="redirected-tags-action" data-destination="redirected-tags">Redirect</span> <span class="action-separator">|</span> <span class="delete-action" data-destination="delete">Delete</span>`;
                break;
        }
        // If the tag is redirected, we need to add a textbox to it to show its redirection
        if (tag.redirected) {
            const inputElement = document.createElement("input");
            inputElement.setAttribute("type", "text");
            inputElement.setAttribute("placeholder", "Category or Link ID");
            inputElement.setAttribute("disabled", "disabled");
            inputElement.classList.add("redirected-input");
            inputElement.value = tag.redirected;
            // Append all the elements to the container
            containerDiv.append(...[checkbox, tagPElement, inputElement, requestResultsElement, actionsElement, dateElement]);
            containerDiv.classList.add("tag-in-focus-redirected");
        } else {
            // Append all the elements to the container
            containerDiv.append(...[checkbox, tagPElement, requestResultsElement, actionsElement, dateElement]);
            containerDiv.classList.add("tag-in-focus");
        }
        // Then append each tag to the section
        tagSection.querySelector(`#${name}-tags`).append(containerDiv);
    });
    // Set the count element to the amount of children in the x-tags element
    tagSection.querySelector(`#${name}-tags-count`).innerHTML = tagSection.querySelector(`#${name}-tags`).children.length;
}
// Event listener for tags, makes them be selectable
function makeTagsSelectable() {
    // select all tags, maybe move to where we make the tags?
    const tags = document.querySelectorAll(".tag-in-focus, .tag-in-focus-redirected");
    // For each tag add an event listener
    tags.forEach(tag => tag.addEventListener("click", (evnt) => {
        // Ignore clicks on the checkbox or the actions element (span)
        if (evnt.target.closest("input") || evnt.target.closest("span")) {
            return;
        }
        // If the tag is selected, deselect
        if (evnt.currentTarget.children[0].checked) {
            evnt.currentTarget.children[0].checked = false;
            evnt.currentTarget.classList.remove("selected");
            // If tag not selected, select
        } else {
            evnt.currentTarget.children[0].checked = true;
            evnt.currentTarget.classList.add("selected");
        }
        // Update the selected count at the top of the section
        updatedSelectedCount(tag.parentElement.id);
    }));
}

// Function used to make select all button select all
function selectAllEvent(checkboxes) {
    checkboxes.forEach(checkbox => {
        // Add event listener to each checkbox
        checkbox.addEventListener("click", (evnt) => {
            // Get the section of the checkbox
            const parentElement = evnt.target.parentElement.parentElement.parentElement;
            // Get the tags within the container
            const tags = parentElement.querySelectorAll(".tag-in-focus, .tag-in-focus-redirected");

            // Get a count of how many tags have been selected already
            let selectedTagsCount = 0
            tags.forEach(tag => {
                if (tag.classList.contains("selected"))
                    selectedTagsCount++;
            });

            // Select all tags, if not all have been selected
            if (selectedTagsCount < tags.length) {
                tags.forEach(tag => {
                    tag.querySelector("input").checked = true;
                    tag.classList.add("selected");
                });
                // IF all tags are selected, deselect them
            } else {
                tags.forEach(tag => {
                    tag.querySelector("input").checked = false;
                    tag.classList.remove("selected");
                })
            }
            // Update the selection count
            updatedSelectedCount(tags[0].parentElement.id);

        });
    });
}

// Function used to update the element that shows how many elements have been selected
// Table should be the id of the container holding the tags
function updatedSelectedCount(table) {
    const tableElementID = table.replace("tags", "section");
    const selectedCountElementID = table.replace("tags", "selectedCount");
    const tableElement = document.querySelector(`#${tableElementID}`);
    tableElement.querySelector(`#${selectedCountElementID}`).innerHTML = tableElement.querySelectorAll(".selected").length;
}
// Function used to update the count in a table after an event
// Table should be the id of the container holding the tags
function updateCountInSection(table) {
    document.querySelector(`#${table}-count`).innerHTML = document.querySelector(`#${table}`).children.length;
}
// Function used to sort tags by date
function sortTagsByDate(tableID) {
    const table = document.querySelector(`#${tableID}`);
    const sortingActionButton = table.querySelector(".top-bar-actions span:nth-child(4)")


    // Get associated tags and convert HTML object to Array to be sortable
    const tags = Array.from(table.querySelectorAll(".tag-in-focus, .tag-in-focus-redirected"));
    // Remove ^ or V from other options
    removeArrowFromOtherSortingAction();

    // SOrt descending
    if (sortingActionButton.dataset.discoveryDateAscending == "true") {
        tags.sort((a, b) => {
            const valueA = parseFloat(a.dataset.discoveryDate);
            const valueB = parseFloat(b.dataset.discoveryDate);
            return valueB - valueA;
        })
        sortingActionButton.dataset.discoveryDateAscending = false;
        sortingActionButton.innerHTML = "V Sort by Discovery Date";
        // Sort ascending 
    } else {
        tags.sort((a, b) => {
            const valueA = parseFloat(a.dataset.discoveryDate);
            const valueB = parseFloat(b.dataset.discoveryDate);
            return valueA - valueB;
        })
        sortingActionButton.innerHTML = "^ Sort by Discovery Date";
        sortingActionButton.dataset.discoveryDateAscending = true;
    }
    // Append tags back to their parent to sort them
    tags.forEach(tag => tag.parentElement.appendChild(tag));
}

// Add event listeners to the sort by results tag
// Function used to sort tags by results
function sortTagsByResults(tableID) {
    const table = document.querySelector(`#${tableID}`);
    const sortingActionButton = table.querySelector(".top-bar-actions span:nth-child(3)")

    // Get associated tags and convert HTML object to Array to be sortable
    const tags = Array.from(table.querySelectorAll(".tag-in-focus, .tag-in-focus-redirected"));
    // Remove ^ or V from other options
    removeArrowFromOtherSortingAction();

    // SOrt descending
    if (sortingActionButton.dataset.sortedResAscending == "true") {
        tags.sort((a, b) => {
            const valueA = parseFloat(a.dataset.resultsCount);
            const valueB = parseFloat(b.dataset.resultsCount);
            return valueB - valueA;
        })
        sortingActionButton.dataset.sortedResAscending = false;
        sortingActionButton.innerHTML = "V Sort by Results";
        // Sort ascending 
    } else {
        tags.sort((a, b) => {
            const valueA = parseFloat(a.dataset.resultsCount);
            const valueB = parseFloat(b.dataset.resultsCount);
            return valueA - valueB;
        })
        sortingActionButton.innerHTML = "^ Sort by Results";
        sortingActionButton.dataset.sortedResAscending = true;
    }
    // Append tags back to their parent to sort them
    tags.forEach(tag => tag.parentElement.appendChild(tag));
}


// Add event listeners to the sort by requests tag
// Function used to sort tags by requested option
function sortTagsByRequest(tableID) {
    // Select all button associated with sort by requested
    const table = document.querySelector(`#${tableID}`);
    const sortingActionButton = table.querySelector(".top-bar-actions span:nth-child(2)")
    // Get all the tags in the same div as the action button and convert into an array to be sortable
    const tags = Array.from(table.querySelectorAll(".tag-in-focus, .tag-in-focus-redirected"));
    // Remove ^ or V from other options
    removeArrowFromOtherSortingAction();
    // SOrt descending
    if (sortingActionButton.dataset.sortedReqAscending == "true") {
        tags.sort((a, b) => {
            const valueA = parseFloat(a.dataset.requestCount);
            const valueB = parseFloat(b.dataset.requestCount);
            return valueB - valueA;
        })
        sortingActionButton.dataset.sortedReqAscending = false;
        sortingActionButton.innerHTML = "V Sort by Requested";
        // Sort ascending 
    } else {
        tags.sort((a, b) => {
            const valueA = parseFloat(a.dataset.requestCount);
            const valueB = parseFloat(b.dataset.requestCount);
            return valueA - valueB;
        })
        sortingActionButton.innerHTML = "^ Sort by Requested";
        sortingActionButton.dataset.sortedReqAscending = true;
    }
    // Append back each element to the parent
    tags.forEach(tag => tag.parentElement.appendChild(tag));
}


// Add event listener to sort tags alphabetically
// Function used to sort tags by alphabetically option
function sortTagsAlphabetically(tableID, movingTag = false) {
    // Select table and the button used to sort
    const table = document.querySelector(`#${tableID}`);
    const sortingActionButton = table.querySelector(".top-bar-actions span:nth-child(1)")

    // Get associated tags and convert to array
    const tags = Array.from(table.querySelectorAll(".tag-in-focus, .tag-in-focus-redirected"));
    // Remove ^ or V from other options
    removeArrowFromOtherSortingAction();

    // If this is called when we move the tags, just sort them alphabetically and nothing else
    if (movingTag) {
        tags.sort((a, b) => {
            const valueA = a.querySelector(".tag").innerHTML;
            const valueB = b.querySelector(".tag").innerHTML;
            return valueA.localeCompare(valueB);
        })
        // SOrt descending
    } else if (sortingActionButton.dataset.sortedAlphaAscending == "true") {
        tags.sort((a, b) => {
            const valueA = a.querySelector(".tag").innerHTML;
            const valueB = b.querySelector(".tag").innerHTML;
            return valueA.localeCompare(valueB);
        })
        sortingActionButton.dataset.sortedAlphaAscending = false;
        sortingActionButton.innerHTML = "V Sort Alphabetically";
        // Sort ascending 
    } else {
        tags.sort((a, b) => {
            const valueA = a.querySelector(".tag").innerHTML;
            const valueB = b.querySelector(".tag").innerHTML;
            return valueB.localeCompare(valueA);
        })
        sortingActionButton.innerHTML = "^ Sort Alphabetically";
        sortingActionButton.dataset.sortedAlphaAscending = true;
    }
    // Append back each tag to their parent to reorganize
    tags.forEach(tag => tag.parentElement.appendChild(tag));
}

// Function used to remove little arrow on other sorting actions when other action selected
function removeArrowFromOtherSortingAction() {
    // Select all sort action span tags
    document.querySelectorAll(".top-bar-actions span").forEach(element => {
        // See if the span has an arrow
        if (element.innerHTML[0] == "V" || element.innerHTML[0] == "^") {
            // If its not visible, ignore
            if (!element.checkVisibility()) {
                return;
            }
            // Remove the arrow, its the first character
            element.innerHTML = String(element.innerHTML).slice(1);
        }
    });
}

// Function that adds functionality to individual action buttons
// It creates an object of data used by the performAction function in order to organize the tags
function individualActionFunctionality() {
    const actionSpanTags = document.querySelectorAll(".actions span:nth-child(odd");
    actionSpanTags.forEach(action => {
        action.addEventListener("click", (evnt) => {
            let data = {
                "destination": evnt.currentTarget.dataset.destination,
                "tags": [evnt.currentTarget.parentElement.parentElement],
                "currentParent": evnt.currentTarget.parentElement.parentElement.parentElement.id
            }
            performAction(data);

        });
    });
}

// Function to do add bulk action functionality
function bulkActionFunctionality() {
    const buttons = document.querySelectorAll(".bulk-actions-button");
    buttons.forEach(button => {
        button.addEventListener("click", (evnt) => {
            const section = button.dataset.section;
            const tags = document.querySelector(`#${section}`).querySelectorAll(".selected")
            let data = {
                "destination": evnt.currentTarget.previousElementSibling.value,
                "tags": tags,
                "currentParent": section
            }
            performAction(data);
        });
    });
}

// Function that organizes the tag after user selects an action
function performAction(data) {
    // If action  is to tag, not tag or not allowed the tag, simply move the tag and change some styles and counts
    if (data.destination == "tagged-tags" || data.destination == "not-tagged-tags" || data.destination == "not-allowed-tags") {
        // Iterate through each tag 
        data.tags.forEach(tag => {
            // Each tag has actions, some are set to display none, ensure all are displayed
            tag.querySelectorAll(".actions > *").forEach(element => element.style.display = "inline");
            // Now set the action that we don't need to none
            //  This is the tag associated with the destination section
            //  ie: Tagged button goes away if we move tag to Tagged
            tag.querySelector(`.${data.destination}-action`).style.display = "none";
            // Hide separator
            tag.querySelector(`.${data.destination}-action + span`).style.display = "none";
            // If tag is selected, remove its class and uncheck its checkbox
            if (tag.querySelector("input[type=\"checkbox\"]").checked = true) {
                tag.classList.remove("selected");
                tag.querySelector("input[type=\"checkbox\"]").checked = false;
            }

            // If the tag has a text box for redirection, we need to remove the textbox
            if (tag.querySelector(".redirected-input")) {
                tag.querySelector(".redirected-input").remove();
                tag.classList.remove("tag-in-focus-redirected");
                tag.classList.add("tag-in-focus");
            }
            // Add animation to make it small
            tag.style.animation = "minimize .5s ease 1";

            tag.addEventListener("animationend", (evnt) => {
                // Now append the tag to the destination
                document.querySelector(`#${data.destination}`).prepend(tag);
                // Add bold to show its not saved
                tag.querySelector(".tag").style.fontWeight = "bold";
                // Add animation to make to bigger
                tag.style.animation = "maximize .5s ease 1";

                // Update count of source element
                updateCountInSection(data.currentParent);
                // ALso update the selected count, if the tag was selected
                updatedSelectedCount(data.currentParent);

                // Update count of the destination element
                updateCountInSection(data.destination);

                // Remove ^ or V from sorting options
                removeArrowFromOtherSortingAction();

                // Used to make source parent max size change, to ensure user cannot keep making it larger and larger
                // Only if theme is set to multi-view and not the pending-section
                if (!data.currentParent.includes("pending")) {
                    if (localStorage.getItem("layout") == "multi-view") {
                    const currentParent = document.querySelector(`#${data.currentParent}`);
                    const childrenHeight = Array.from(currentParent.children).reduce(
                        (height, child) => height + child.getBoundingClientRect().height,
                        0
                    );
                    currentParent.style.maxHeight = `${childrenHeight}px`;
                    }
                }
                tag.addEventListener("animationend", (evnt) => {
                    // Used to make source parent max size change, to ensure user cannot keep making it larger and larger
                    // Only if theme is set to multi-view 
                    if (localStorage.getItem("layout") == "multi-view") {
                    const destinationParent = document.querySelector(`#${data.destination}`);
                    const destinationChildrenHeight = Array.from(destinationParent.children).reduce(
                        (height, child) => height + child.getBoundingClientRect().height,
                        0
                    );
                    destinationParent.style.maxHeight = `${destinationChildrenHeight}px`;
                    }
                }, { "once": true });
            }, { "once": true });

        });
        // If the select all checkbox is check, remove check status
        if (document.querySelector(`#${data.currentParent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked) {
            document.querySelector(`#${data.currentParent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked = false;
        }
        // Inform user of move, based on layout pass different parameters
        if (localStorage.getItem("layout") == "tab-view") {
            showStatusThenHide(data.tags.length, data.destination.replace("-tags", "").replace("-", " "), undefined, data.currentParent.replace("-tags", ""));
        } else {
            showStatusThenHide(data.tags.length, data.destination.replace("-tags", "").replace("-", " "));
        }


        const saveButton = document.querySelector("#save");
        if (saveButton.disabled) {
            saveButton.disabled = false;
        }

    } else if (data.destination == "redirected-tags") {
        const dialogBox = document.querySelector("#dialog-redirection");
        let message = "";
        data.tags.forEach((tag, index, array) => {
            tag.classList.add("redirect-pending");
            if (index == array.length - 1) {
                message += `${tag.querySelector("p.tag").innerHTML}`;
            } else {
                message += `${tag.querySelector("p.tag").innerHTML}, `;
            }
        });
        dialogBox.querySelector("#redirect-dialog-tags").innerHTML = message;
        dialogBox.showModal();
    } else if (data.destination == "delete") {
        const dialogBox = document.querySelector("#dialog-remove");
        let message = "";
        data.tags.forEach((tag, index, array) => {
            tag.classList.add("delete-pending");
            if (index == array.length - 1) {
                message += `${tag.querySelector("p.tag").innerHTML}`;
            } else {
                message += `${tag.querySelector("p.tag").innerHTML}, `;
            }
        });
        dialogBox.querySelector("#delete-dialog-tags").innerHTML = message;
        dialogBox.showModal();
    }
}

function addRedirectDialogBoxActions() {
    // Submit button
    const dialogBox = document.querySelector("#dialog-redirection");
    dialogBox.querySelector("button:first-of-type").addEventListener("click", (evnt) => {
        // Flag used to keep track if a tag was just updated, not moved (used for the notice)
        let updatedRedirectTags = false;
        
        const tags = document.querySelectorAll(".redirect-pending");
        tags.forEach(tag => {
            // Ignore tags that are not present on the screen
            if (!tag.checkVisibility()) {
                return
            }
            // Save source parent to update count later
            const sourceParent = tag.parentElement.id;
            // If tag contains text box (we are editing a redirected tag), modify value in text box
            if (tag.querySelector("input[type=\"text\"]")) {
                updatedRedirectTags = true;
                const inputElement = tag.querySelector("input[type=\"text\"]");
                inputElement.value = dialogBox.querySelector("input[type=\"text\"]").value;

                // Deselect if selected
                tag.querySelector("input[type=\"checkbox\"]").checked = false;
                tag.classList.remove("selected");

                tag.querySelector(".tag").style.fontWeight = "bold";

            } else {
                const inputElement = document.createElement("input");
                inputElement.setAttribute("type", "text");
                inputElement.setAttribute("placeholder", "Category or Link ID");
                inputElement.setAttribute("disabled", "disabled");
                inputElement.classList.add("redirected-input");

                inputElement.value = dialogBox.querySelector("input[type=\"text\"]").value;
                tag.insertBefore(inputElement, tag.querySelector(".request-results"));

                // Add animation to make it small
                tag.style.animation = "minimize .5s ease 1";

                // After the tag shrinks: recount, do needed styles, append to destination, then do maximize
                tag.addEventListener("animationend", (evnt) => {
                    // Add bold to show its not saved
                    tag.querySelector(".tag").style.fontWeight = "bold";
                    // Add animation to make to bigger
                    tag.style.animation = "maximize .5s ease 1";
                    // add and remove classes
                    tag.classList.add("tag-in-focus-redirected");
                    tag.classList.remove("tag-in-focus");
                    // Append tag to the redirected section
                    document.querySelector("#redirected-tags").prepend(tag);
                    // Remove ^ or V from sorting options
                    removeArrowFromOtherSortingAction();
                    // Make sure tag is not checked
                    tag.classList.remove("selected");
                    tag.querySelector("input[type=\"checkbox\"]").checked = false;
                    // Update count of source element
                    updateCountInSection(sourceParent);
                    // ALso update the selected count, if the tag was selected
                    updatedSelectedCount(sourceParent);
                    // Update count of the destination element
                    updateCountInSection("redirected-tags");
                    for (let actionSpan of tag.querySelector(".actions").children) {
                        actionSpan.style.display = "";
                    }

                    // Used to make source parent max size change, to ensure user cannot keep making it larger and larger
                    // Only if theme is set to multi-view and not the pending-section
                    const currentParent = document.querySelector(`#${sourceParent}`);
                    if (!currentParent.id.includes("pending")) {
                        if (localStorage.getItem("layout") == "multi-view") {
                            const childrenHeight = Array.from(currentParent.children).reduce((height, child) => height + child.getBoundingClientRect().height,0);
                            currentParent.style.maxHeight = `${childrenHeight}px`;
                        }
                    }
                    // After it has maximized, set max height for multi-view theme
                    tag.addEventListener("animationend", (evnt) => {
                        // Used to make source parent max size change, to ensure user cannot keep making it larger and larger
                        // Only if theme is set to multi-view 
                        if (localStorage.getItem("layout") == "multi-view") {
                            const destinationParent = document.querySelector(`#redirected-tags`);
                            const destinationChildrenHeight = Array.from(destinationParent.children).reduce((height, child) => height + child.getBoundingClientRect().height, 0);
                            destinationParent.style.maxHeight = `${destinationChildrenHeight}px`;
                        }

                    }, { "once": true });
                }, { "once": true });
            }
            // If the select all checkbox is check, remove check status
            if (document.querySelector(`#${sourceParent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked) {
                document.querySelector(`#${sourceParent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked = false;
            }
            // Enable save button if it has not been enabled yet
            const saveButton = document.querySelector("#save");
            if (saveButton.disabled) {
                saveButton.disabled = false;
            }

            // Remove the pending class
            tag.classList.remove("redirect-pending");
            // Inform user of move, based on layout pass different parameters
            if (localStorage.getItem("layout") == "tab-view") {
                if (updatedRedirectTags) {
                    showStatusThenHide(tags.length, "redirected", "updateRedirect", "redirected");
                } else {
                    showStatusThenHide(tags.length, "redirected", undefined, sourceParent.replace("-tags", ""));
                }                
            } else {
                if (updatedRedirectTags) {
                    showStatusThenHide(tags.length, "redirected", "updateRedirect");
                } else {
                    showStatusThenHide(tags.length, "redirected");
                }
            }
        });

        // Remove text user inputs from the textbox
        dialogBox.querySelector("input[type=\"text\"]").value = "";
        dialogBox.close();
    });

    // Add close functionality and deselect tags (remove the pending class)
    dialogBox.querySelector("button:last-of-type").addEventListener("click", (evnt) => {
        // Remove text user inputs from the textbox
        dialogBox.querySelector("input[type=\"text\"]").value = "";
        // Close dialog box
        dialogBox.close();
        // Remove the class from the tag
        let tags = document.querySelectorAll(".redirect-pending");
        tags.forEach(tag => {
            if (tag.checkVisibility()) {
                tag.classList.remove("redirect-pending");
            }
        })
    })
}
// Function used to add event listeners for the delete dialog box
//  Used when user wants to delete tags
function addDeleteDialogBoxActions() {
    const dialogBox = document.querySelector("#dialog-remove");
    // Delete button
    dialogBox.querySelector("button:first-of-type").addEventListener("click", (evnt) => {
        const tags = document.querySelectorAll(".delete-pending");
        let parent;
        tags.forEach(tag => {
            // Ignore tags that are not present on the screen
            if (!tag.checkVisibility()) {
                return
            }
            // Save parent to update count
            parent = tag.parentElement.id;

            tag.style.animation = "minimize .5s ease 1";

            tag.addEventListener("animationend", (evnt) => {
                tag.remove()

                // ADD CHECK HERE IF WE ARE IN OTHER THEME!!!!!!!!!!
                const parentElement = document.querySelector(`#${parent}`);
                const parentChildrenHeight = Array.from(parentElement.children).reduce(
                    (height, child) => height + child.getBoundingClientRect().height,
                    0
                );
                parentElement.style.maxHeight = `${parentChildrenHeight}px`;
                updateCountInSection(parent);
                updatedSelectedCount(parent);
            });
            // If the select all checkbox is check, remove check status
            if (document.querySelector(`#${parent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked) {
                document.querySelector(`#${parent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked = false;
            }
            // Remove tag then update the counts of its parent

        });
        dialogBox.close();

        // Inform user of move, based on layout pass different parameters
        if (localStorage.getItem("layout") == "tab-view") {
            showStatusThenHide(tags.length, parent.replace("-tags", ""), "delete", undefined, parent.replace("-tags", ""));
        } else {
            showStatusThenHide(tags.length, parent.replace("-tags", ""), "delete");
        }
    });
    // Event listener for button to cancel removal
    dialogBox.querySelector("button:last-of-type").addEventListener("click", (evnt) => {
        dialogBox.close();
        let tags = document.querySelectorAll(".delete-pending");
        tags.forEach(tag => {
            tag.classList.remove("delete-pending");
        });
    });
}

// Function used to inform user of tags being moved
function showStatusThenHide(count, destination, other='', source='') {

    /* To show a notice to the user. update the destination (multi-view) or source (tab-view) top bar dataset value
    of notice (this is the message) and set property --notice-color (color of pseudo element)
    */
    // If source is passed, mean we are in tab view, therefore we show notice in the source top bar 
    if (source !== '') {
        // Block for move to tagged, not tagged, and not allowed
        if (other !== "delete" && other !== "updateRedirect" && destination !== "redirected") {
            document.querySelector(`#${source}-section .table-top-bar`).dataset.notice = `${count} ${count > 1 ? 'tags' : 'tag'} moved to ${destination.toUpperCase()}`;
            document.querySelector(`#${source}-section .table-top-bar`).style.setProperty(`--notice-color`, `rgb(164, 238, 182)`);
        // block for delete
        } else if (other == "delete") {
            document.querySelector(`#${source}-section .table-top-bar`).dataset.notice = `${count} ${count > 1 ? 'tags' : 'tag'} DELETED`;
            document.querySelector(`#${source}-section .table-top-bar`).style.setProperty(`--notice-color`, `rgb(238, 164, 164)`);
        // Block for when user changes redirect value of a tag
        } else if (other == "updateRedirect") {
            document.querySelector(`#${source}-section .table-top-bar`).dataset.notice = `${count} ${count > 1 ? 'tags' : 'tag'} UPDATED`;
            document.querySelector(`#${source}-section .table-top-bar`).style.setProperty(`--notice-color`, `rgb(234, 238, 164)`); 
        // Block for user moving tag to redirect section
        } else if (destination == "redirected") {
            // console.log(source);
            document.querySelector(`#${source}-section .table-top-bar`).dataset.notice = `${count} ${count > 1 ? 'tags' : 'tag'}  moved to ${destination.toUpperCase()}`;
            document.querySelector(`#${source}-section .table-top-bar`).style.setProperty(`--notice-color`, `rgb(234, 238, 164)`); 
        }
    // The following blocks are for the multi view
    // Block for when user updates redirect value
    } else if (other == "updateRedirect") {
        document.querySelector(`#${destination}-section .table-top-bar`).dataset.notice = `${count} ${count > 1 ? 'tags' : 'tag'} UPDATED`;
        document.querySelector(`#${destination}-section .table-top-bar`).style.setProperty(`--notice-color`, `rgb(234, 238, 164)`);
    // Block for when user does delete action
    } else if (other== "delete") {
        document.querySelector(`#${destination}-section .table-top-bar`).dataset.notice = `${count} ${count > 1 ? 'tags' : 'tag'} DELETED`;
        document.querySelector(`#${destination}-section .table-top-bar`).style.setProperty(`--notice-color`, `rgb(238, 164, 164)`);
    //Block when user moves a tag to tagged, not tagged, not allowed, and redirected
    } else {
        // console.log(document.querySelector(`#${destination}-section .table-top-bar`));
        document.querySelector(`#${destination}-section .table-top-bar`).dataset.notice = `${count} ${count > 1 ? 'tags' : 'tag'} ADDED`;
        document.querySelector(`#${destination}-section .table-top-bar`).style.setProperty(`--notice-color`, `rgb(164, 238, 182)`);
    }
    // Time out used to remove styles from pseudo element, hiding the notice
    setTimeout(() => {
        if (source !== '') {
            document.querySelector(`#${source}-section .table-top-bar`).dataset.notice = "";
            document.querySelector(`#${source}-section .table-top-bar`).style.setProperty(`--notice-color`, `transparent`);    
        } else {
            document.querySelector(`#${destination}-section .table-top-bar`).dataset.notice = "";
            document.querySelector(`#${destination}-section .table-top-bar`).style.setProperty(`--notice-color`, `transparent`);
        }
    }, 500)
}


// Function used to ensure user cannot keep resizing the resizable divs. 
function addResizeObserverToTagsElements() {
    const tagTables = document.querySelectorAll('#right-pane .tags');
    // Add ResizeObserver Obj to each table of tags
    tagTables.forEach(tagTable => {
        const observer = new ResizeObserver(() => {

            // If the table has a transition state, exit 
            if (tagTable.dataset.transition == "true") {
                return;
            }
            // On resize, sat the divs max height to the scroll height to prevent infinite resizing
            tagTable.style.maxHeight = `${tagTable.scrollHeight}px`;
            // If user shrinks it to less than 20, resize the top bar of the table
            if (tagTable.getClientRects()[0].height < 20) {
                // Top bar will have the resize-observer-watch class if it can be resized by this
                if (tagTable.parentElement.querySelector(".resize-observer-watch")) {
                    tagTable.parentElement.querySelector(".resize-observer-watch").style.height = "50px";
                    // Rotate drop down arrow
                    tagTable.parentElement.querySelector(".resize-observer-watch").querySelector(".drop-down").style.rotate = "-90deg";
                }
                // Shrink the element too
                tagTable.style.height = "0px";
                tagTable.style.resize = "none";
                
                
                // If the div is more than 20, expand the top bar
            } else {
                tagTable.style.resize = "vertical";
                // ONly if the top bar has the needed class
                if (tagTable.parentElement.querySelector(".resize-observer-watch")) {
                    tagTable.parentElement.querySelector(".resize-observer-watch").style.height = "128px";
                }
            }
        });
        observer.observe(tagTable);
        // Save observer in the element as an attribute to remove later
        tagTable._observer = observer;
    });
}
// Function used to remove the resize observer object 
function removeResizeObserverToTagsElements() {
    const tagTables = document.querySelectorAll('#right-pane .tags');
    tagTables.forEach(tagTable => {
        tagTable._observer?.disconnect();
        delete tagTable._observer;
    });
}
// Function used to expand a section when user clicks the title
function titleClickEvent(evnt) {
    // Select the section the title is for
    const section = evnt.currentTarget.parentElement.parentElement.parentElement.querySelector(".tags");
    // If height of section is greater than 0, we shrink it
    if (Number(section.style.height.replace("px", "")) > 0) {
        // Give it transition state
        section.dataset.transition = "true";
        // Remove the class for resize observer for the top bar (so ResizeObserver does not run)
        evnt.currentTarget.parentElement.parentElement.classList.remove("resize-observer-watch");
        // Shrink top bar to 50px
        evnt.currentTarget.parentElement.parentElement.style.height = "50px";
        // Add a transition for the section and shrink
        section.style.transition = "height .5s ease";
        section.style.height = "0px";
        // Rotate drop down arrow
        evnt.currentTarget.querySelector("span").style.rotate = "-90deg";

        // Once transition ends: remove transition property, remove transition state, and add back resize observer class
        section.addEventListener("transitionend", (evnt) => {
            section.style.transition = "";
            evnt.currentTarget.parentElement.querySelector(".table-top-bar").classList.add("resize-observer-watch");
            section.dataset.transition = "false";
        }, { once: true });
    } else {
        // If the section is minimized...
        // Remove the class for resize observer for the top bar (so ResizeObserver does not run)
        evnt.currentTarget.parentElement.parentElement.classList.remove("resize-observer-watch");
        // Add transition state and increase in size
        section.dataset.transition = "true";
        evnt.currentTarget.parentElement.parentElement.style.height = "128px";
        // Now enlarge the section 
        section.style.transition = "height .5s ease";
        section.style.height = "220px";
        section.style.resize = "";

        // Rotate drop down arrow
        evnt.currentTarget.querySelector("span").style.rotate = "0deg";

        // Once transition ends: remove transition property, remove transition state, and add back resize observer class
        section.addEventListener("transitionend", (evnt) => {
            evnt.currentTarget.parentElement.querySelector(".table-top-bar").classList.add("resize-observer-watch");
            section.dataset.transition = "false";
            section.style.transition = "";
        }, { once: true });
    }
}


// Add event listener to each section title of the table with tags in the right pane 
// to expand or shrink them
function addSectionTitleExpandShrink() {
    document.querySelectorAll("#right-pane .section-title").forEach(title => {
        title.classList.add("multi-view-section-title");

        title.setAttribute("title", "Click to expand or minimize");
        title.addEventListener("click", titleClickEvent);

        const dropDownElement = document.createElement("span");
        dropDownElement.innerHTML = "&#x25BC;";
        dropDownElement.classList.add("drop-down");
        title.prepend(dropDownElement);

    });
}
// Function to remove shrink expand functionality for each section
function removeSectionTitleExpandShrink() {
    document.querySelectorAll("#multi-view-pane .section-title").forEach(title => {
        title.classList.remove("multi-view-section-title");
        title.parentElement.parentElement.style.height = "";
        title.removeAttribute("title");
        title.removeEventListener('click', titleClickEvent);
        title.querySelector("span")?.remove();
    });
}
// Function used to set the layout
function setLayout() {
    // Multi View
    if (localStorage.getItem("layout") == "multi-view") {
        // Remove tab selectors
        removeTabSelectors();
        // Adjust display styles used for tab selectors to show each section
        for (const rule of document.querySelector("#styles").sheet.cssRules) {
            if (rule.selectorText == ".tab-section") {
                rule.style.setProperty("display", "");
            }
        }

        // Add needed classes, event listeners and resizeObservers needed for the theme
        document.querySelector("main").classList.add("multi-view-main");
        document.querySelector("#pending-section").classList.add("multi-view-pending-section");
        document.querySelector("#multi-view-pane").id = "right-pane";
        document.querySelectorAll("#right-pane .tags").forEach((element) => element.classList.add("multi-view-tags"));
        document.querySelectorAll("#right-pane .table-top-bar").forEach((element) => element.classList.add("multi-view-top-bar"));
        addSectionTitleExpandShrink();
        document.querySelectorAll("#right-pane>div").forEach((element) => element.classList.add("multi-view-transition-divs"));
        addResizeObserverToTagsElements();
        
    // For tab view
    } else {
        // Remove resize observer
        removeResizeObserverToTagsElements();
        // Create tab selectors
        createTabSelectors();
        // Adjust display styles used for tab selectors
        for (const rule of document.querySelector("#styles").sheet.cssRules) {
            if (rule.selectorText == ".tab-section") {
                rule.style.setProperty("display", "none");
            }
        }
        // Remove needed classes, and event listeners needed for the multi-view layout
        document.querySelector("main").classList.remove("multi-view-main");
        document.querySelector("#pending-section").classList.remove("multi-view-pending-section");
        if (document.querySelector("#right-pane")) {
            document.querySelector("#right-pane").id = "multi-view-pane";
        }
        document.querySelectorAll("#multi-view-pane .tags").forEach((element) => element.classList.remove("multi-view-tags"));
        document.querySelectorAll("#multi-view-pane .table-top-bar").forEach((element) => element.classList.remove("multi-view-top-bar"));
        removeSectionTitleExpandShrink();
        document.querySelectorAll("#multi-view-pane>div").forEach((element) => element.classList.add("multi-view-transition-divs"));
    }
}

main();