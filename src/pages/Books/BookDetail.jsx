import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BookDetailUI } from "./BookDetailUI";
import { db } from "../../lib/db";
import { v4 as uuidv4 } from "uuid";
import Swal from "sweetalert2";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";
import { saveAs } from "file-saver";

export const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [activeSection, setActiveSection] = useState("intro"); // 'intro' or chapterId
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    loadBook();
  }, [id]);

  const loadBook = async () => {
    const data = await db.read();
    if (data && data.books) {
      const foundBook = data.books.find(b => b.id === id);
      if (foundBook) {
        // Migration: Convert legacy string content to blocks
        let migrated = false;
        const updatedChapters = foundBook.chapters.map(chapter => {
          if (typeof chapter.content === 'string') {
            migrated = true;
            return {
              ...chapter,
              blocks: [{ id: uuidv4(), type: 'prose', content: chapter.content }],
              content: undefined // Clear old field
            };
          }
          return chapter;
        });

        if (migrated) {
          const updatedBook = { ...foundBook, chapters: updatedChapters };
          setBook(updatedBook);
          saveBook(updatedBook);
        } else {
          setBook(foundBook);
        }
      } else {
        navigate("/books");
      }
    }
  };

  const saveBook = async (updatedBook) => {
    const data = await db.read();
    if (data && data.books) {
      const index = data.books.findIndex(b => b.id === id);
      if (index !== -1) {
        data.books[index] = updatedBook;
        await db.write(data);
        setBook({ ...updatedBook });
      }
    }
  };

  const handleUpdateContent = (contentOrBlocks) => {
    if (!book) return;
    const updatedBook = { ...book };
    
    if (activeSection === "intro") {
      updatedBook.introduction = contentOrBlocks;
    } else {
      const chapter = updatedBook.chapters.find(c => c.id === activeSection);
      if (chapter) {
        chapter.blocks = contentOrBlocks;
      }
    }
    saveBook(updatedBook);
  };

  const handleAddChapter = () => {
    if (!book) return;
    const newChapterId = uuidv4();
    const updatedBook = {
        ...book,
        chapters: [...book.chapters, { 
            id: newChapterId, 
            title: "New Chapter", 
            blocks: [{ id: uuidv4(), type: 'prose', content: "" }] 
        }]
    };
    saveBook(updatedBook);
    setActiveSection(newChapterId);
  };

  const handleDeleteChapter = async (chapterId) => {
     if (!book) return;
     
     const result = await Swal.fire({
       title: "Delete this chapter?",
       text: "You won't be able to revert this!",
       icon: "warning",
       showCancelButton: true,
       confirmButtonColor: "#3085d6",
       cancelButtonColor: "#d33",
       confirmButtonText: "Yes, delete it!"
     });

     if (result.isConfirmed) {
       const updatedBook = {
           ...book,
           chapters: book.chapters.filter(c => c.id !== chapterId)
       };
       saveBook(updatedBook);
       if (activeSection === chapterId) setActiveSection("intro");
       Swal.fire("Deleted!", "Your chapter has been deleted.", "success");
     }
  };

  const handleRenameChapter = (chapterId, newTitle) => {
      if (!book) return;
      const updatedBook = { ...book };
      const chapter = updatedBook.chapters.find(c => c.id === chapterId);
      if (chapter) chapter.title = newTitle;
      saveBook(updatedBook);
  };

  const handleMoveChapter = (chapterId, direction) => {
    if (!book) return;
    const chapters = [...book.chapters];
    const index = chapters.findIndex(c => c.id === chapterId);
    if (index === -1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= chapters.length) return;

    const [movedChapter] = chapters.splice(index, 1);
    chapters.splice(newIndex, 0, movedChapter);

    const updatedBook = { ...book, chapters };
    saveBook(updatedBook);
  };

  const containsArabic = (text) => {
    const arabicPattern = /[\u0600-\u06FF]/;
    return arabicPattern.test(text);
  };

  const handleExportWord = async () => {
    if (!book) return;

    const sections = [];

    // Introduction
    const introParagraphs = book.introduction.split("\n").map(text => {
        const isArabic = containsArabic(text);
        return new Paragraph({
            text,
            bidirectional: isArabic,
            alignment: isArabic ? AlignmentType.RIGHT : AlignmentType.LEFT,
        });
    });

    sections.push({
        properties: {},
        children: [
            new Paragraph({
                text: book.title,
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
            }),
            new Paragraph({ text: "", spacing: { after: 400 } }),
            new Paragraph({
                text: "Introduction",
                heading: HeadingLevel.HEADING_1,
                bidirectional: containsArabic("Introduction"), // Consistent with global settings
            }),
            ...introParagraphs,
            new Paragraph({ text: "", spacing: { after: 400 } }),
        ],
    });

    // Chapters
    book.chapters.forEach((chapter) => {
        const isChapterTitleArabic = containsArabic(chapter.title);
        const chapterChildren = [
            new Paragraph({
                text: chapter.title,
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 400 },
                bidirectional: isChapterTitleArabic,
                alignment: isChapterTitleArabic ? AlignmentType.RIGHT : AlignmentType.LEFT,
            }),
        ];

        (chapter.blocks || []).forEach(block => {
            const isBlockArabic = containsArabic(block.content);
            block.content.split("\n").forEach(line => {
                if (block.type === 'poem') {
                    chapterChildren.push(new Paragraph({
                        children: [new TextRun({ text: line, italics: true, font: "Arial" })],
                        alignment: AlignmentType.CENTER,
                        bidirectional: containsArabic(line),
                        spacing: { before: 100, after: 100 }
                    }));
                } else {
                    chapterChildren.push(new Paragraph({ 
                        text: line,
                        bidirectional: containsArabic(line),
                        alignment: containsArabic(line) ? AlignmentType.RIGHT : AlignmentType.LEFT,
                    }));
                }
            });
        });

        sections.push({
            properties: {},
            children: chapterChildren,
        });
    });

    const doc = new Document({
        styles: {
            default: {
                document: {
                    run: {
                        font: "Arial",
                        size: 24, // 12pt
                    },
                },
            },
        },
        sections: sections,
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${book.title}.docx`);
  };

  if (!book) return <div>Loading...</div>;

  return (
    <BookDetailUI 
      book={book} 
      activeSection={activeSection} 
      isEditMode={isEditMode}
      onToggleEdit={() => setIsEditMode(!isEditMode)}
      onSectionChange={setActiveSection}
      onContentChange={handleUpdateContent}
      onAddChapter={handleAddChapter}
      onDeleteChapter={handleDeleteChapter}
      onRenameChapter={handleRenameChapter}
      onMoveChapter={handleMoveChapter}
      onExportWord={handleExportWord}
    />
  );
};

