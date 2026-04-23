import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useArticleStore } from '../store/useArticleStore';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

const formSchema = z.object({
  title: z.string().min(1, '请输入文章标题').max(50, '标题最大长度不能超过 50 个字符'),
  status: z.enum(['draft', 'published'], {
    message: '请选择状态',
  }),
});

type FormValues = z.infer<typeof formSchema>;

interface ArticleModalProps {
  visible: boolean;
  articleId: string | null;
  onClose: () => void;
}

const ArticleModal: React.FC<ArticleModalProps> = ({ visible, articleId, onClose }) => {
  const { articles, addArticle, updateArticle } = useArticleStore();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      status: 'draft',
    },
  });

  useEffect(() => {
    if (visible) {
      if (articleId) {
        // Edit mode: populate fields
        const article = articles.find((a) => a.id === articleId);
        if (article) {
          form.reset({
            title: article.title,
            status: article.status,
          });
        }
      } else {
        // Create mode: reset fields
        form.reset({
          title: '',
          status: 'draft',
        });
      }
    }
  }, [visible, articleId, articles, form]);

  const onSubmit = (values: FormValues) => {
    if (articleId) {
      updateArticle(articleId, values);
      toast.success('更新成功');
    } else {
      addArticle(values);
      toast.success('发布成功');
    }
    onClose();
  };

  return (
    <Dialog open={visible} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{articleId ? '编辑文章' : '发布新文章'}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>标题</FormLabel>
                  <FormControl>
                    <Input placeholder="请输入标题，最多 50 字" maxLength={50} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>状态</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择状态" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="draft">保存为草稿</SelectItem>
                      <SelectItem value="published">立即发布</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                取消
              </Button>
              <Button type="submit">确定</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ArticleModal;
