package com.example.eecms.attachment;

import com.example.eecms.expense.Expense;
import jakarta.persistence.*;

@Entity
@Table(name = "forum_attachment")
public class Attachment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "expense_id", nullable = false)
    private Expense expense;
    private String fileName;
    @Column(nullable = false)
    private String contentType;
//    @Lob
    @Column(name = "file_data", columnDefinition = "bytea", nullable = false)
    private byte[] fileData;

    public Attachment() {
    }

    public long getId() {return id;}

    public void setId(long id) {this.id = id;}

    public Expense getExpense() {return expense;}

    public void setExpense(Expense expense) {this.expense = expense;}

    public String getFileName() {return fileName;}

    public void setFileName(String fileName) {this.fileName = fileName;}

    public String getContentType() {return contentType;}

    public void setContentType(String contentType) {this.contentType = contentType;}

    public byte[] getFileData() {return fileData;}

    public void setFileData(byte[] fileData) {this.fileData = fileData;}
}
