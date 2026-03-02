from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    LibraryViewSet, AuthorViewSet,
    BookViewSet, MemberViewSet, BorrowViewSet
)

router = DefaultRouter()
router.register(r'libraries', LibraryViewSet)
router.register(r'authors', AuthorViewSet)
router.register(r'books', BookViewSet)
router.register(r'members', MemberViewSet)
router.register(r'borrows', BorrowViewSet)

urlpatterns = [
    path('', include(router.urls)),
]