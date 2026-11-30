---
status: draft
section: write
updated: 2026-11-30
---
# Add, edit and describe images

Put pictures in a note, describe and caption them, change how they look, and print them.

> **TL;DR.** Paste or drop a picture into a note, or type `/` and choose **Image**. Right-click an image for everything else: **Edit description…**, **Edit caption**, **Replace image…**, **Save image…**, **Auto caption with AI…**, **Edit image…**, the width (**Column**, **Wide**, **Actual size**), **Rounded corners** and **Limit height**.

**Applies to:** the desktop app on Windows, in a project or a Markdown file.

## Add an image {#add}

- **Paste** a picture you copied, or **drop** a picture file onto the note.
- Or type `/`, choose **Image**, and pick a file.

**Result:** the picture is copied into the note's images folder and shown where the caret was. Location and camera details are removed from copies that go public. A plain text (`.txt`) file can't hold images; save it as Markdown first.

![The Garden log note with a picture of a seed tray and the caption Day nine: the peas are ahead, as always.](media/help-image-in-note-light.png "An image with its caption under it.")

## Describe an image {#describe}

1. Right-click the image and choose **Edit description…**.
2. Type the **Image description**: what the picture shows, read aloud to someone who can't see it.
3. Optionally type a **Caption**, shown below the image.
4. Choose **Save**.

Undo restores both. To type a caption directly under the image, choose **Add caption** or **Edit caption**; `Enter` finishes it, and removing all its words removes the caption. Descriptions and captions stay in standard Markdown, as `![description](image.png "caption")`.

![An image's right-click menu: Cut, Copy, Replace image, Save image, Edit description, Edit caption, Auto caption with AI, Edit image, and Display with Column, Wide and Actual size.](media/help-image-menu-light.png "Everything for one image is in its right-click menu.")

## Write a caption with AI {#caption-with-ai}

1. Right-click the image and choose **Auto caption with AI…**.
2. Choose a connected AI service. The dialog shows its model and whether it runs on this computer or in the cloud. This choice doesn't change which one rewrites.
3. Edit the instruction if you like, then choose **Generate caption**. **Stop** cancels without changing the caption.
4. Review and edit the result, then choose **Use caption**.

Only a smaller, location-free copy of this image and your instruction are sent, never the note or its name. Undo restores the previous caption. If the service can't read images, the dialog shows what it said; choose another service or **Write caption**. To connect one, see [Connect an AI service](../connect-an-ai-service/).

![Auto caption with AI for the seedlings picture, with Ollama · llava · This computer chosen, the caption Pea and tomato seedlings in a tray on a sunny windowsill., the instruction Write a short caption for this image., and Cancel, Generate caption and Use caption.](media/help-image-caption-ai-light.png "You review every caption before it's used.")

## Copy, replace or save an image {#copy-replace-save}

Right-click one image:

- **Copy** puts its picture, description and caption on the clipboard, not its file location. **Cut** does the same and removes the image from the note; Undo restores it, and its file is never deleted.
- **Replace image…** swaps in another picture and keeps the description, caption and display choices. Undo restores the old one.
- **Save image…** saves a separate PNG copy where you choose. **Cancel** changes nothing.

## Change how images look {#look}

**Rounded corners** and **Limit height** change the selected images, and are remembered on this computer for the next image you add. Images you added before keep their own choices. Choose **Column**, **Wide** or **Actual size** under **Display** to change an image's width, and **Edit image…** to crop or rotate it.

![A picture of seedlings in Garden log, selected, with its outline showing.](media/help-image-edit-light.png "Select an image to work with it.")

## Print images {#print}

Choose the trigger, the small dot at the top of the window, then **⋯ → Print…** on the toolbar, or type *print* in **Actions** and choose **Print this note…**. Then choose a printer or **Save as PDF**. Pictures fit inside the margins, stay on one page and keep their captions. While they're prepared, **Preparing images for print…** shows with **Cancel**. A missing picture prints its description in italic, or **Image unavailable** if it has none. Printing never changes your note.

## If something goes wrong

- **A picture shows as broken:** its file was moved or deleted. Choose **Retry**, or **Replace image…** to pick it again.
- **An image couldn't be saved, copied or replaced:** your note is unchanged. Check the folder you chose, then try again.
- **The caption service fails:** see [If the test fails](../connect-an-ai-service/#if-the-test-fails) in *Connect an AI service*.

## Related

- [Connect an AI service](../connect-an-ai-service/)
- [Share a private note with a link or a code](../share-a-private-note/)
- [Find and replace, in one note or all notes](../find-and-replace/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Add%20and%20edit%20images)
