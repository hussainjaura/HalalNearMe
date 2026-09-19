import { useState, useEffect } from "react";

function Saved(){
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetch('https://jsonplaceholder.typicode.com/posts')
        .then(res => res.json())
        .then(data => {
            setPosts(data);
            setLoading(false)
        })
        .catch(err => {
            setError('Failed to load users!')
            setLoading(false)
        })
    }, [])
    // this shows that it runs when component runs^^^

    if(loading) return <p>Loading...</p>

    if (error) return <p style={{color: 'red'}}>{error}</p>

    return(
        <div>
            <h1>Posts:</h1>
            {posts.slice(0,10).map(post => (
                <div key={post.id}>
                    <p>{post.title}</p>
                    <p>{post.body}</p>
                </div>
            ))}

        </div>
    );
}

export default Saved;

