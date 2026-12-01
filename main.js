"use strict";
/*
TODO ------------------------
    Fix naming conventions
    Possibly do pages for tags? Not sure (do if i need more time)
    REdo sorting functions, they should be one or more stand alone in a way like the actions
*/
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
// Generate the tags
generateTags(tagsToReview, document.querySelector("#pending-section"), "pending");
generateTags(tagsValidated, document.querySelector("#tagged-section"), "tagged");
generateTags(tagsUntagged, document.querySelector("#not-tagged-section"), "not-tagged");
generateTags(tagsRedirected, document.querySelector("#redirected-section"), "redirected");
generateTags(tagsBad, document.querySelector("#not-allowed-section"), "not-allowed");
makeTagsSelectable();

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
        // console.log(tag.parentElement.id)
        updatedSelectedCount(tag.parentElement.id);
    }));
}

selectAllEvent(document.querySelectorAll(".top-bar-actions input[type=\"checkbox\"]"));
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
document.querySelectorAll(".top-bar-actions span:nth-child(4)").forEach(element => element.addEventListener("click", (evnt) => { sortTagsByDate(evnt.target.dataset.section); }));
function sortTagsByDate(tableID) {
    const table = document.querySelector(`#${tableID}`);
    const sortingActionButton = table.querySelector(".top-bar-actions span:nth-child(4)")
    console.log(sortingActionButton);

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
            // console.log(valueA, valueB);
            return valueA - valueB;
        })
        sortingActionButton.innerHTML = "^ Sort by Discovery Date";
        sortingActionButton.dataset.discoveryDateAscending = true;
    }
    // Append tags back to their parent to sort them
    tags.forEach(tag => tag.parentElement.appendChild(tag));
}

// Add event listeners to the sort by results tag
document.querySelectorAll(".top-bar-actions span:nth-child(3)").forEach(element => element.addEventListener("click", (evnt) => { sortTagsByResults(evnt.target.dataset.section); }));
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
            // console.log(valueA, valueB);
            return valueA - valueB;
        })
        sortingActionButton.innerHTML = "^ Sort by Results";
        sortingActionButton.dataset.sortedResAscending = true;
    }
    // Append tags back to their parent to sort them
    tags.forEach(tag => tag.parentElement.appendChild(tag));
}


// Add event listeners to the sort by requests tag
document.querySelectorAll(".top-bar-actions span:nth-child(2)").forEach(element => element.addEventListener("click", (evnt) => { sortTagsByRequest(evnt.target.dataset.section) }));
// Function used to sort tags by requested option
function sortTagsByRequest(tableID) {
    // Select all button associated with sort by requested
    const table = document.querySelector(`#${tableID}`);
    const sortingActionButton = table.querySelector(".top-bar-actions span:nth-child(2)")
    // Get all the tags in the same div as the action button and convert into an array to be sortable
    const tags = Array.from(table.querySelectorAll(".tag-in-focus, .tag-in-focus-redirected"));
    console.log(tags);
    // Remove ^ or V from other options
    removeArrowFromOtherSortingAction();
    // SOrt descending
    if (sortingActionButton.dataset.sortedReqAscending == "true") {
        tags.sort((a, b) => {
            const valueA = parseFloat(a.dataset.requestCount);
            const valueB = parseFloat(b.dataset.requestCount);
            // console.log(valueA, valueB);
            return valueB - valueA;
        })
        sortingActionButton.dataset.sortedReqAscending = false;
        sortingActionButton.innerHTML = "V Sort by Requested";
        // Sort ascending 
    } else {
        tags.sort((a, b) => {
            const valueA = parseFloat(a.dataset.requestCount);
            const valueB = parseFloat(b.dataset.requestCount);
            // console.log(valueA, valueB);
            return valueA - valueB;
        })
        sortingActionButton.innerHTML = "^ Sort by Requested";
        sortingActionButton.dataset.sortedReqAscending = true;
    }
    // Append back each element to the parent
    tags.forEach(tag => tag.parentElement.appendChild(tag));
}
// Add event listener to sort tags alphabetically
document.querySelectorAll(".top-bar-actions span:nth-child(1)").forEach(element => element.addEventListener("click", (evnt) => { sortTagsAlphabetically(evnt.target.dataset.section) }));
// Function used to sort tags by alphabetically option
function sortTagsAlphabetically(tableID, movingTag = false) {
    // Select table and the button used to sort
    const table = document.querySelector(`#${tableID}`);
    const sortingActionButton = table.querySelector(".top-bar-actions span:nth-child(1)")
    console.log("Sort by Alphabetical");

    // Get associated tags and convert to array
    const tags = Array.from(table.querySelectorAll(".tag-in-focus, .tag-in-focus-redirected"));
    // Remove ^ or V from other options
    removeArrowFromOtherSortingAction();

    // If this is called when we move the tags, just sort them alphabetically and nothing else
    if (movingTag) {
        tags.sort((a, b) => {
            const valueA = a.querySelector(".tag").innerHTML;
            const valueB = b.querySelector(".tag").innerHTML;
            // console.log(test);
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
individualActionFunctionality();
function individualActionFunctionality() {
    const actionSpanTags = document.querySelectorAll(".actions span:nth-child(odd");
    // console.log(actionSpanTags);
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

bulkActionFunctionality();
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
            // Now append the tag to the destination
            document.querySelector(`#${data.destination}`).prepend(tag);
            tag.querySelector(".tag").style.fontWeight = "bold";

            // Remove ^ or V from sorting options
            removeArrowFromOtherSortingAction();
        });
        // Update count of the destination element
        updateCountInSection(data.destination);
        // Update count of source element
        updateCountInSection(data.currentParent);
        // ALso update the selected count, if the tag was selected
        updatedSelectedCount(data.currentParent);
        // If the select all checkbox is check, remove check status
        if (document.querySelector(`#${data.currentParent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked) {
            document.querySelector(`#${data.currentParent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked = false;
        }
        // sortTagsAlphabetically(data.destination.replace("tags", "section"), true);
        showStatusThenHide(data.tags.length, data.destination.replace("-tags", "").replaceAll("-", " ").toUpperCase());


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

addRedirectDialogBoxActions();
function addRedirectDialogBoxActions() {
    // Submit button
    const dialogBox = document.querySelector("#dialog-redirection");
    dialogBox.querySelector("button:first-of-type").addEventListener("click", (evnt) => {
        const tags = document.querySelectorAll(".redirect-pending");
        tags.forEach(tag => {
            // Ignore tags that are not present on the screen
            if (!tag.checkVisibility()) {
                return
            }
            // If tag contains text box (we are editing a redirected tag), modify value in text box
            if (tag.querySelector("input[type=\"text\"]")) {
                // console.log("has redirect");
                const inputElement = tag.querySelector("input[type=\"text\"]");
                inputElement.value = dialogBox.querySelector("input[type=\"text\"]").value;

                // Deselect if selected
                tag.querySelector("input[type=\"checkbox\"]").checked = false;
                tag.classList.remove("selected");
            } else {
                // If there is no text box, add it and put value
                const inputElement = document.createElement("input");
                inputElement.setAttribute("type", "text");
                inputElement.setAttribute("placeholder", "Category or Link ID");
                inputElement.setAttribute("disabled", "disabled");
                inputElement.classList.add("redirected-input");
                inputElement.value = dialogBox.querySelector("input[type=\"text\"]").value;
                tag.insertBefore(inputElement, tag.querySelector(".request-results"));

                // add and remove classes
                tag.classList.add("tag-in-focus-redirected");
                tag.classList.remove("tag-in-focus");
                // Make sure tag is not checked
                tag.classList.remove("selected");
                tag.querySelector("input[type=\"checkbox\"]").checked = false;

                // Save source parent to update count later
                const sourceParent = tag.parentElement.id;

                // Append tag to the redirected section
                document.querySelector("#redirected-tags").prepend(tag);
                tag.querySelector(".tag").style.fontWeight = "bold";
                // Remove ^ or V from sorting options
                removeArrowFromOtherSortingAction();

                // Update count of source element
                updateCountInSection(sourceParent);
                // ALso update the selected count, if the tag was selected
                updatedSelectedCount(sourceParent);
                // Update count of the destination element
                updateCountInSection("redirected-tags");

                const saveButton = document.querySelector("#save");
                if (saveButton.disabled) {
                    saveButton.disabled = false;
                }


                // If the select all checkbox is check, remove check status
                if (document.querySelector(`#${sourceParent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked) {
                    document.querySelector(`#${sourceParent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked = false;
                }
            }
            // Remove the pending class
            tag.classList.remove("redirect-pending");
            // Inform user of move
            showStatusThenHide(tags.length, "Redirected");
        });
        // sortTagsAlphabetically("redirected-section", true);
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
addDeleteDialogBoxActions();
function addDeleteDialogBoxActions() {
    const dialogBox = document.querySelector("#dialog-remove");
    // Delete button
    dialogBox.querySelector("button:first-of-type").addEventListener("click", (evnt) => {
        const tags = document.querySelectorAll(".delete-pending");
        tags.forEach(tag => {
            // Ignore tags that are not present on the screen
            if (!tag.checkVisibility()) {
                return
            }
            // Save parent to update count
            const parent = tag.parentElement.id;
            // Remove tag then update the counts of its parent
            tag.remove()
            updateCountInSection(parent);
            updatedSelectedCount(parent);

            // If the select all checkbox is check, remove check status
            if (document.querySelector(`#${parent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked) {
                document.querySelector(`#${parent.replace("tags", "section")}`).querySelector(".top-bar-actions input[type=\"checkbox\"]").checked = false;
            }
        });
        dialogBox.close();

        // document.querySelectorAll(".top-bar-actions input[type=\"checkbox\"]").checked = false;
        showStatusThenHide(tags.length, "Delete");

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

// Function used to show a snackbar to inform user of tags being moved
function showStatusThenHide(count, destination) {
    const snackbar = document.createElement("div");
    snackbar.classList.add("status");
    if (destination == "Delete") {
        snackbar.innerHTML = `<p><b>${count}</b> keyword${count > 1 ? 's' : ''} <b>DELETED</b></p>`;
    } else {
        snackbar.innerHTML = `<p><b>${count}</b> keyword${count > 1 ? 's' : ''} moved to <b>${destination}</b></p>`;
    }
    document.body.appendChild(snackbar);
    snackbar.offsetHeight;
    snackbar.classList.add("moved");
    setTimeout(() => {
        snackbar.classList.remove("moved")
    }, 3000)
}



const saveButton = document.querySelector("#save");
saveButton.addEventListener("click", (evnt) => {
    alert("Real implementation will cause reload. This is here for fun :)");
})




const tables = document.querySelectorAll('main>div:nth-child(n+2) .tags');
console.log(tables);
tables.forEach(table => {
    new ResizeObserver(() => {
        console.log(table.previousElementSibling);
        console.log(table.previousElementSibling.getClientRects());
        table.parentElement.style.maxHeight = `${table.scrollHeight + table.previousElementSibling.getClientRects()[0].height}px`;
        // console.log(table.style.maxHeight);
    }).observe(table);
})
