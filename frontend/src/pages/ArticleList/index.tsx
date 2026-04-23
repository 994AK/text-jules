import React, { useEffect, useState } from 'react';
import { useArticleStore } from '../../store/useArticleStore';
import ArticleModal from '../../components/ArticleModal';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"

const ArticleList: React.FC = () => {
  const { articles, loading, fetchArticles, deleteArticle } = useArticleStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [currentArticleId, setCurrentArticleId] = useState<string | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleCreate = () => {
    setCurrentArticleId(null);
    setModalVisible(true);
  };

  const handleEdit = (id: string) => {
    setCurrentArticleId(id);
    setModalVisible(true);
  };

  const handleDeletePrompt = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteArticle(deleteId);
      toast.success('删除成功');
      setDeleteId(null);
    }
  }

  const handleModalClose = () => {
    setModalVisible(false);
    setCurrentArticleId(null);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold m-0 text-slate-900">文章管理</h1>
        <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
          发布新文章
        </Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>标题</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建时间</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24">
                  Loading...
                </TableCell>
              </TableRow>
            ) : articles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                  No articles found
                </TableCell>
              </TableRow>
            ) : (
              articles.map((article) => (
                <TableRow key={article.id}>
                  <TableCell className="font-medium">{article.title}</TableCell>
                  <TableCell>
                    {article.status === 'published' ? (
                      <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100/80 border-transparent">已发布</Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-slate-100 text-slate-800 hover:bg-slate-100/80">草稿</Badge>
                    )}
                  </TableCell>
                  <TableCell>{new Date(article.createdAt).toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="link" onClick={() => handleEdit(article.id)} className="px-2 text-blue-600">
                      编辑
                    </Button>
                    <Button variant="link" onClick={() => handleDeletePrompt(article.id)} className="px-2 text-red-600 hover:text-red-700">
                      删除
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ArticleModal
        visible={modalVisible}
        articleId={currentArticleId}
        onClose={handleModalClose}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除这篇文章吗？</AlertDialogTitle>
            <AlertDialogDescription>
              删除后无法恢复。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white">
              确认
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
};

export default ArticleList;