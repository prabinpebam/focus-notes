# Add, edit and describe images

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

Put pictures in a note, describe and caption them, change how they look, and print them.

> [!NOTE]
> **TL;DR.** Paste or drop a picture into a note, or type <kbd>/</kbd> and choose **Image**. Right-click an image for everything else: **Edit description…**, **Add caption**, **Replace image…**, **Save image…**, **Rounded corners**, **Limit height** and **Auto caption with AI…**.

**Applies to:** the desktop app on Windows, in a project or a Markdown file.

<h2 id="add">Add an image</h2>

- **Paste** a picture you copied, or **drop** a picture file onto the note.
- Or type <kbd>/</kbd>, choose **Image**, and pick a file.

**Result:** the picture is copied into the note's images folder and shown where the caret was. Location and camera details are removed from copies that go public. A plain text (`.txt`) file can't hold images; save it as Markdown first.

<figure class="slate-figure" data-scene="help-image-in-note">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-image-in-note-dark.png">
    <img src="media/help-image-in-note-light.png" alt="A garden log note with a photo of tomato seedlings and the caption Week three, under the grow light.">
  </picture>
  <figcaption>An image with its caption under it.</figcaption>
</figure>

<h2 id="describe">Describe an image</h2>

1. Right-click the image and choose **Edit description…**.
2. Type the **Image description**: what the picture shows, read aloud to someone who can't see it.
3. Optionally type a **Caption**, shown below the image.
4. Choose **Save**.

Undo restores both. To type a caption directly under the image, choose **Add caption** or **Edit caption**; <kbd>Enter</kbd> finishes it, and removing all its words removes the caption. Descriptions and captions stay in standard Markdown, as `![description](image.png "caption")`.

<figure class="slate-figure" data-scene="help-image-menu">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-image-menu-dark.png">
    <img src="media/help-image-menu-light.png" alt="The image's right-click menu with Edit description, Add caption, Replace image, Save image, Rounded corners, Limit height and Auto caption with AI.">
  </picture>
  <figcaption>Everything for one image is in its right-click menu.</figcaption>
</figure>

<h2 id="caption-with-ai">Write a caption with AI</h2>

1. Right-click the image and choose **Auto caption with AI…**.
2. Choose a connected AI service. The dialog shows its model and whether it runs on this computer or in the cloud. This choice doesn't change which one rewrites.
3. Edit the instruction if you like, then choose **Generate caption**. **Stop** cancels without changing the caption.
4. Review and edit the result, then choose **Use caption**.

Only a smaller, location-free copy of this image and your instruction are sent, never the note or its name. Undo restores the previous caption. If the service can't read images, the dialog shows what it said; choose another service or **Write caption**. To connect one, see [Connect an AI service](connect-an-ai-service.md).

<figure class="slate-figure" data-scene="help-image-caption-ai">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-image-caption-ai-dark.png">
    <img src="media/help-image-caption-ai-light.png" alt="The Auto caption with AI dialog with a local service chosen and a suggested caption ready to use.">
  </picture>
  <figcaption>You review every caption before it's used.</figcaption>
</figure>

<h2 id="copy-replace-save">Copy, replace or save an image</h2>

Right-click one image:

- **Copy** puts its picture, description and caption on the clipboard, not its file location. **Cut** does the same and removes the image from the note; Undo restores it, and its file is never deleted.
- **Replace image…** swaps in another picture and keeps the description, caption and display choices. Undo restores the old one.
- **Save image…** saves a separate PNG copy where you choose. **Cancel** changes nothing.

<h2 id="look">Change how images look</h2>

**Rounded corners** and **Limit height** change the selected images, and are remembered on this computer for the next image you add. Images you added before keep their own choices. Choose **Column**, **Wide** or **Actual** to change an image's width.

<figure class="slate-figure" data-scene="help-image-edit">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-image-edit-dark.png">
    <img src="media/help-image-edit-light.png" alt="A wide image with rounded corners selected, with its size options shown.">
  </picture>
  <figcaption>Size and corners, per image.</figcaption>
</figure>

<h2 id="print">Print images</h2>

Choose **More → Print…** on the toolbar, or type *print* in **Actions** and choose **Print this note…**. Then choose a printer or **Save as PDF**. Pictures fit inside the margins, stay on one page and keep their captions. While they're prepared, **Preparing images for print…** shows with **Cancel**. A missing picture prints its description in italic, or **Image unavailable** if it has none. Printing never changes your note.

## If something goes wrong

- **A picture shows as broken:** its file was moved or deleted. Choose **Retry**, or **Replace image…** to pick it again.
- **An image couldn't be saved, copied or replaced:** your note is unchanged. Check the folder you chose, then try again.
- **The caption service fails:** see [If the test fails](connect-an-ai-service.md#if-the-test-fails) in *Connect an AI service*.

## Related

- [Connect an AI service](connect-an-ai-service.md)
- [Share a private note with a link or a code](share-a-private-note.md)
- [Find and replace, in one note or all notes](find-and-replace.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Add%20and%20edit%20images)
