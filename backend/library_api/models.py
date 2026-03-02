from django.db import models


class Library(models.Model):
    library_id = models.AutoField(primary_key=True)
    library_name = models.CharField(max_length=255)

    def __str__(self):
        return self.library_name

    class Meta:
        db_table = 'library'


class Author(models.Model):
    author_id = models.AutoField(primary_key=True)
    author_name = models.CharField(max_length=255)

    def __str__(self):
        return self.author_name

    class Meta:
        db_table = 'author'


class Book(models.Model):
    book_id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=255)
    author = models.ForeignKey(Author, on_delete=models.CASCADE, related_name='books')
    library = models.ForeignKey(Library, on_delete=models.CASCADE, related_name='books')

    def __str__(self):
        return self.title

    class Meta:
        db_table = 'book'


class Member(models.Model):
    member_id = models.AutoField(primary_key=True)
    member_name = models.CharField(max_length=255)

    def __str__(self):
        return self.member_name

    class Meta:
        db_table = 'member'


class Borrow(models.Model):
    borrow_id = models.AutoField(primary_key=True)
    borrow_date = models.DateField()
    return_date = models.DateField(null=True, blank=True)
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='borrows')
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='borrows')

    def __str__(self):
        return f"Borrow #{self.borrow_id}"

    class Meta:
        db_table = 'borrow'