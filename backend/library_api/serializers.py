from rest_framework import serializers
from .models import Library, Author, Book, Member, Borrow


class LibrarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Library
        fields = '__all__'


class AuthorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Author
        fields = '__all__'


class BookSerializer(serializers.ModelSerializer):
    # Shows author and library names in GET responses
    author_name = serializers.CharField(source='author.author_name', read_only=True)
    library_name = serializers.CharField(source='library.library_name', read_only=True)

    class Meta:
        model = Book
        fields = '__all__'


class MemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Member
        fields = '__all__'


class BorrowSerializer(serializers.ModelSerializer):
    # Shows member and book names in GET responses
    member_name = serializers.CharField(source='member.member_name', read_only=True)
    book_title = serializers.CharField(source='book.title', read_only=True)

    class Meta:
        model = Borrow
        fields = '__all__'