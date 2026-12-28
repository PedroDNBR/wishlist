import { Layout } from "@/Base/Layout";
import { ButtonComponent } from "@/Components/Button";
import { FormLayout, Container } from "@/Components/CategoryForm/styles";
import { InputControlled } from "@/Components/Input";
import { ProductCard } from "@/Components/ProductCard";
import { FormEvent, useEffect, useState } from "react";
import { Controller, useController, useForm, useWatch } from "react-hook-form";
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Dropdown } from "@/Components/Dropdown";
import { Item, Trigger } from "@/Components/Dropdown/styles";
import { GoPlus } from 'react-icons/go'
import axios from "axios";
import { router } from '@inertiajs/react';
import { useFormErrors } from "@/Hooks/useFormErrors";
import { Category } from "@/Types/Category";
import { Product } from "@/Types/Product";
import { useTranslation } from "react-i18next";
import { ReactSelectControlled } from "@/Components/ReactSelectControlled";
import { Container as ImageSubmitContainer } from '@/Components/OpenImageModalInputButton/style';
import { TextEditorMenuBar } from "@/Components/TextEditor";
import { DescriptionEditorContainer, DescriptionEditorContent, DescriptionEditorWrapper } from "@/Components/TextEditor/style";
import { MdFileUpload } from "react-icons/md";
import { useEditor, EditorContent, Content } from "@tiptap/react";
import { Error, Label } from "@/Components/Input/style";
import StarterKit from '@tiptap/starter-kit'
import * as Dialog from '@radix-ui/react-dialog';
import { OpenImageModal } from "@/Components/OpenImageModal";

interface UpdateProductProps {
  product: Product;
  errors: Record<string, string> | undefined | null;
  categories: Category[];
}

export default function UpdateProduct({ errors, categories, product: editProduct }: UpdateProductProps) {
  const {
    control,
    setError,
    setValue,
    clearErrors,
    handleSubmit,
    formState: { errors: formErrors }
  } = useForm();

  const { t } = useTranslation();

  const { handleErrors } = useFormErrors({errors, setError, enabled: false});
  
  useEffect(() => {
    if (!errors) return;

    handleErrors();
  }, [errors])

  const placeholderImage = "https://bartenderstore.com.br/wp-content/uploads/2023/05/no-image.jpg"

  const [productDescription, setProductDescription] = useState<string>("");
  const [productCategories, setProductCategories] = useState<Category[]>([]);
  const [productImage, setProductImage] = useState<string>(placeholderImage);
  const [productImageFile, setProductImageFile] = useState<File | undefined>(undefined);

  const [product, setProduct] = useState<Product>(editProduct);

  const productName = useWatch({
    control,
    name: "name",
  });

  const productPrice = useWatch({
    control,
    name: "lowest_price",
  });

  const productUrl = useWatch({
    control,
    name: "url",
  });

  useEffect(() => {
    if (!productPrice) return;
    formatPrice(productPrice);
  }, [productPrice]);
  function formatPrice(productPrice: string)  {
    let price = productPrice ?? '';
    price = price.replace(/\D/g, "");
    price = price.replace(/(\d)(\d{2})$/, "$1.$2");
    price = price.replace(/(?=(\d{3})+(\D))\B/g, ",");
    setValue('lowest_price', price);
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (productUrl) getImage();
    }, 1500)

    return () => clearTimeout(delayDebounceFn)
  }, [productUrl])

  async function getImage() {
    if (!productUrl) return;
    if (productUrl === editProduct.url) return;
    try {
      const response = await axios.post('/api/image', { url: productUrl });
      if(response.data)
        setProductImage(response.data);
    } catch (e) {}
  }

  function defineProduct() {
    const newProduct = {
      name: productName ?? t('labels:favorite-product'),
      lowest_price: productPrice ?? 3000,
      url: productUrl,
      image_url: productImage,
      categories: productCategories,
      description: productDescription
    };
    setProduct(newProduct);
  }

  useEffect(() => {
    defineProduct();
  }, [productName, productPrice, productCategories, productImage, productDescription]);

  function deleteCategory(id?: number) {
    const newItems = productCategories.filter((category: Category) => category.id !== id);
    setProductCategories(newItems);
  }

  function setProductImageAndImageFile(preview: string, file?: File) {
    setProductImageFile(file);
    setProductImage(preview);
  }

  const categoriesSelect = () => {
    return categories.filter(category => !productCategories.includes(category)).map((category: Category) => {
      return {
        id: category.id,
        value: category.id,
        name: category.name,
        label: category.name,
        color: category.color,
      };
    });
  }

  async function sendProduct(data: any) {
    const productToSend = {
      name: productName,
      lowest_price: productPrice,
      url: productUrl,
      image_url: productImage,
      categories: productCategories,
      description: productDescription
    };
    let response;
    if(productImageFile) {
      const formData = new FormData();
      formData.append("file", productImageFile);
      response = await axios.post('/api/store-image', formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        }
      });
      setProductImage(response.data.location)
        await router.put(`/product/${editProduct.id}`, {...productToSend, image_url: response?.data.location } as any, {
          headers: {
            'Content-Language': localStorage.getItem('i18nextLng') ?? 'en',
          },
        });
    } else {
        await router.put(`/product/${editProduct.id}`, productToSend as any, {
          headers: {
            'Content-Language': localStorage.getItem('i18nextLng') ?? 'en',
          },
        });
    }
    // reset();
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    clearErrors();
    return handleSubmit(sendProduct)(event);
  }

  const descriptionError = formErrors.description?.message as string | undefined;
  const imageError = formErrors.image_url?.message as string | undefined;

  const formattedCategories = () => {
    return editProduct.categories.filter(category => !productCategories.includes(category)).map((category: Category) => {
      return {
        id: category.id,
        value: category.id,
        name: category.name,
        label: category.name,
        color: category.color,
      };
    });
  }

  useEffect(() => {
    setProductImage(editProduct.image_url);
    setValue('name', editProduct.name);
    setValue('url', editProduct.url);
    setValue('lowest_price', editProduct.lowest_price);
    setProductCategories(editProduct.categories);
    setProductDescription(editProduct.description ?? '');
    editor.commands.setContent(editProduct.description as Content);
  }, [])

    const extensions = [StarterKit]

    const [isModalOpen, setIsModalOpen] = useState(false);

    function handleClose()
    {
      setIsModalOpen(false);
    }

    const editor = useEditor({
      extensions,
      onUpdate({ editor }) {
          setProductDescription(editor.isEmpty ? '' : editor.getHTML());
      },
    });

  return (
    <>
        <Dialog.Root open={isModalOpen}>
          <FormLayout>
            <ProductCard product={product} onDelete={deleteCategory} isEditingImage={true} setProductImageAndImageFile={setProductImageAndImageFile}>
            </ProductCard>
            <Container>
              <form onSubmit={submitForm}>
                <InputControlled control={control} label={t('inputs:name')} type="text" name="name" max={55} />
                <InputControlled control={control} label={t('inputs:url')} type="text" name="url" onPaste={getImage} />
                <InputControlled control={control} label={t('inputs:lowest-price')} type="text" max={10} name="lowest_price" />
                <ReactSelectControlled control={control} placeHolder={t('inputs:select-categories')} label={t('inputs:categories')} name="categories" setValue={setProductCategories} options={categoriesSelect} isOptionDisabled={() => productCategories.length > 3} selected={formattedCategories()} />
                <ImageSubmitContainer onClick={() => setIsModalOpen(true)}>
                  <MdFileUpload/> {t('inputs:image-upload')}
                </ImageSubmitContainer>
                <Error>{imageError}</Error>

                <DescriptionEditorWrapper>
                  <DescriptionEditorContainer isError={!!descriptionError}>
                    <Label isError={!!descriptionError} htmlFor="Descrição" >{t('inputs:description')}</Label>
                    <TextEditorMenuBar editor={editor} />
                    <DescriptionEditorContent editor={editor} />
                  </DescriptionEditorContainer>
                  <Error>{descriptionError}</Error>
                </DescriptionEditorWrapper>
                <ButtonComponent name={t('inputs:update')} />
              </form>
            </Container>
          </FormLayout>
          <OpenImageModal onClose={handleClose} setImageAndImageFile={setProductImageAndImageFile} />
        </Dialog.Root>
    </>
  )
}